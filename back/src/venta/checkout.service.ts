import {
  BadRequestException,
  Inject,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectDataSource, InjectRepository } from '@nestjs/typeorm';
import { DataSource, EntityManager, In, IsNull, Repository } from 'typeorm';
import { randomUUID } from 'crypto';

import { Venta } from './entities/venta.entity';
import { DetalleVenta } from './entities/detalle-venta.entity';
import { EstadoVenta } from './enums/estado-venta.enum';
import { CreateCheckoutDto } from './dto/create-checkout.dto';
import { NOTIFICADOR_PAGO } from './notificador-pago';
import type { NotificadorPago } from './notificador-pago';
import { QrService } from './qr.service';

import { EntryEntity } from '../entradas/entities/entry.entity';
import { CambioEstadoEntradaEntity } from '../entradas/entities/cambio-estado-entrada.entity';
import { EstadoEntrada } from '../entradas/enums/estado-entrada.enum';
import { TarifaEntradaEntity } from '../tarifas-entrada/entities/tarifa-entrada.entity';
import { SectorEntity } from '../sectores/entities/sector.entity';
import { EstadoEvento } from '../eventos/enums/estado-evento.enum';
import { Cobro, EstadoCobro } from '../pagos/entities/cobro.entity';
import { UserEntity } from '../users/entities/user.entity';
import { UserRole } from '../users/enums/rol.enum';
import { MercadoPagoService } from '../mercadopago/mercado-pago.service';
import type { PagoExterno } from '../mercadopago/mercado-pago.service';

const MINUTOS_RESERVA = 30;

@Injectable()
export class CheckoutService {
  private readonly logger = new Logger(CheckoutService.name);

  constructor(
    @InjectDataSource() private readonly dataSource: DataSource,
    @InjectRepository(Venta) private readonly ventaRepo: Repository<Venta>,
    @Inject(NOTIFICADOR_PAGO)
    private readonly notificadorPago: NotificadorPago,
    private readonly qrService: QrService,
    private readonly mercadoPagoService: MercadoPagoService,
    private readonly config: ConfigService,
  ) {}

  private get moneda(): string {
    return this.config.get<string>('MP_CURRENCY') ?? 'ARS';
  }

  private generarNumeroVenta(): string {
    return `VEN-${Date.now()}-${Math.floor(1000 + Math.random() * 9000)}`;
  }

  private generaFechaExpiracion(): Date {
    return new Date(Date.now() + MINUTOS_RESERVA * 60 * 1000);
  }

  private async cargarVenta(
    id: string,
    manager?: EntityManager,
  ): Promise<Venta | null> {
    const repositorio = manager ? manager.getRepository(Venta) : this.ventaRepo;
    return repositorio.findOne({
      where: { id },
      relations: {
        usuario: true,
        cobro: true,
        detalleVenta: {
          entradas: true,
          tarifaEntrada: { sector: true, evento: true },
        },
      },
      order: { detalleVenta: { id: 'ASC' } },
    });
  }

  private async cambiarEstadoEntradas(
    manager: EntityManager,
    entradas: EntryEntity[],
    estado: EstadoEntrada,
    limpiarDetalle = false,
  ) {
    if (!entradas.length) return;

    const ahora = new Date();
    const ids = entradas.map((entrada) => entrada.id);
    const cambioRepo = manager.getRepository(CambioEstadoEntradaEntity);

    const cambiosVigentes = await cambioRepo.find({
      where: { entradaId: In(ids), fechaHoraFin: IsNull() },
    });
    for (const cambio of cambiosVigentes) cambio.fechaHoraFin = ahora;
    if (cambiosVigentes.length) await cambioRepo.save(cambiosVigentes);

    for (const entrada of entradas) {
      entrada.estado = estado;
      if (limpiarDetalle) entrada.detalleVentaId = null;
    }
    await manager.getRepository(EntryEntity).save(entradas);

    const nuevosCambios = entradas.map((entrada) =>
      cambioRepo.create({
        entradaId: entrada.id,
        estado,
        fechaHoraInicio: ahora,
        fechaHoraFin: null,
      }),
    );
    await cambioRepo.save(nuevosCambios);
  }

  /** Crea una venta en estado PENDIENTE_PAGO y reserva las entradas. */
  async crearReserva(
    usuarioId: string,
    dto: CreateCheckoutDto,
  ): Promise<Venta> {
    await this.expirarReservasVencidas();

    const cantidades = new Map<number, number>();
    for (const item of dto.items) {
      cantidades.set(
        item.tarifaEntradaId,
        (cantidades.get(item.tarifaEntradaId) ?? 0) + item.cantidad,
      );
    }
    const ids = [...cantidades.keys()];

    return this.dataSource.transaction(async (manager) => {
      const tarifaRepo = manager.getRepository(TarifaEntradaEntity);
      const entradaRepo = manager.getRepository(EntryEntity);

      // Bloquea las tarifas para que dos checkout no comprometan el mismo cupo.
      const bloqueadas = await tarifaRepo
        .createQueryBuilder('tarifa')
        .setLock('pessimistic_write')
        .where('tarifa.id IN (:...ids)', { ids })
        .orderBy('tarifa.id', 'ASC')
        .getMany();
      if (bloqueadas.length !== ids.length) {
        throw new NotFoundException('Una de las tarifas solicitadas no existe');
      }

      const tarifas = await tarifaRepo.find({
        where: { id: In(ids) },
        relations: { sector: true, evento: true },
      });
      const porId = new Map(tarifas.map((tarifa) => [tarifa.id, tarifa]));

      // Bloquea los sectores para que dos tarifas distintas del mismo sector no
      // puedan superar la capacidad en paralelo.
      const sectorIds = [...new Set(tarifas.map((tarifa) => tarifa.sectorId))];
      await manager
        .getRepository(SectorEntity)
        .createQueryBuilder('sector')
        .setLock('pessimistic_write')
        .where('sector.id IN (:...sectorIds)', { sectorIds })
        .orderBy('sector.id', 'ASC')
        .getMany();

      const demandaPorSector = new Map<
        number,
        { capacidad: number; nuevasNecesarias: number }
      >();

      for (const [tarifaId, cantidad] of cantidades) {
        const tarifa = porId.get(tarifaId)!;
        if (tarifa.evento?.estadoEvento !== EstadoEvento.ACTIVO) {
          throw new BadRequestException('El evento no está activo');
        }

        const disponibles = await entradaRepo.count({
          where: {
            tarifaEntradaId: tarifaId,
            estado: EstadoEntrada.DISPONIBLE,
          },
        });
        const grupo = demandaPorSector.get(tarifa.sectorId) ?? {
          capacidad: tarifa.sector.capacidad,
          nuevasNecesarias: 0,
        };
        grupo.nuevasNecesarias += Math.max(0, cantidad - disponibles);
        demandaPorSector.set(tarifa.sectorId, grupo);
      }

      for (const [sectorId, grupo] of demandaPorSector) {
        // Cuenta todas las entradas físicas del sector, estén disponibles,
        // reservadas o vendidas. Así una tarifa no consume cupo que ya está
        // ocupado por entradas disponibles de otra tarifa del mismo sector.
        const entradasEnSector = await entradaRepo.count({
          where: {
            sectorId,
            estado: In([
              EstadoEntrada.DISPONIBLE,
              EstadoEntrada.RESERVADA,
              EstadoEntrada.VENDIDA,
              EstadoEntrada.USADA,
            ]),
          },
        });
        const libresPorCapacidad = Math.max(
          0,
          grupo.capacidad - entradasEnSector,
        );

        if (grupo.nuevasNecesarias > libresPorCapacidad) {
          const sector = tarifas.find(
            (tarifa) => tarifa.sectorId === sectorId,
          )?.sector;
          throw new BadRequestException(
            `No hay disponibilidad suficiente para ${sector?.nombre ?? 'la tarifa'}`,
          );
        }
      }

      const venta = manager.getRepository(Venta).create({
        numeroVenta: this.generarNumeroVenta(),
        usuario: { id: usuarioId } as UserEntity,
        estado: EstadoVenta.PENDIENTE_PAGO,
        fechaExpiracion: this.generaFechaExpiracion(),
        total: 0,
      });
      await manager.getRepository(Venta).save(venta);

      let total = 0;

      for (const [tarifaId, cantidad] of cantidades) {
        const tarifa = porId.get(tarifaId)!;
        const precioUnitario = Number(tarifa.monto);
        const subtotal = precioUnitario * cantidad;
        total += subtotal;

        const detalle = await manager.getRepository(DetalleVenta).save(
          manager.getRepository(DetalleVenta).create({
            cantidad,
            precioUnitario,
            subtotal,
            eventoId: tarifa.eventoId,
            sectorId: tarifa.sectorId,
            tarifaEntradaId: tarifa.id,
            venta,
          }),
        );

        const aReservar = Math.min(
          cantidad,
          await entradaRepo.count({
            where: {
              tarifaEntradaId: tarifaId,
              estado: EstadoEntrada.DISPONIBLE,
            },
          }),
        );

        const existentes = aReservar
          ? await entradaRepo
              .createQueryBuilder('entrada')
              .setLock('pessimistic_write')
              .where('entrada.tarifaEntradaId = :tarifaId', { tarifaId })
              .andWhere('entrada.estado = :estado', {
                estado: EstadoEntrada.DISPONIBLE,
              })
              .limit(aReservar)
              .getMany()
          : [];

        const faltantes = cantidad - existentes.length;
        const nuevas: EntryEntity[] = [];
        for (let i = 0; i < faltantes; i += 1) {
          nuevas.push(
            entradaRepo.create({
              fechaEmision: new Date(),
              codigoQR: randomUUID(),
              estado: EstadoEntrada.RESERVADA,
              eventoId: tarifa.eventoId,
              sectorId: tarifa.sectorId,
              tarifaEntradaId: tarifa.id,
              detalleVentaId: detalle.id,
            }),
          );
        }
        if (nuevas.length) await entradaRepo.save(nuevas);

        const entradas = [...existentes, ...nuevas];
        const ahora = new Date();
        for (const entrada of existentes) {
          entrada.estado = EstadoEntrada.RESERVADA;
          entrada.detalleVentaId = detalle.id;
          entrada.codigoQR = entrada.codigoQR ?? randomUUID();
        }
        if (existentes.length) await entradaRepo.save(existentes);

        const cambios = entradas.map((entrada) =>
          manager.getRepository(CambioEstadoEntradaEntity).create({
            entradaId: entrada.id,
            estado: EstadoEntrada.RESERVADA,
            fechaHoraInicio: ahora,
            fechaHoraFin: null,
          }),
        );
        await manager.getRepository(CambioEstadoEntradaEntity).save(cambios);
      }

      venta.total = total;
      await manager.getRepository(Venta).save(venta);

      return (await this.cargarVenta(venta.id, manager))!;
    });
  }

  /** Inicia Checkout Pro con una order creada con la cuenta única. */
  async iniciarPago(
    ventaId: string,
    usuarioId: string,
    rol: UserRole,
  ): Promise<{
    ventaId: string;
    urlCheckout: string | null;
    ordenId: string | null;
    yaPagada: boolean;
  }> {
    await this.expirarReservasVencidas();

    const venta = await this.cargarVenta(ventaId);
    if (!venta) throw new NotFoundException('Venta no encontrada');

    const esAdmin = rol === UserRole.ADMIN || rol === UserRole.SUPERADMIN;
    if (!esAdmin && venta.usuario.id !== usuarioId) {
      throw new NotFoundException('Venta no encontrada');
    }

    if (venta.estado === EstadoVenta.PAGADA) {
      return {
        ventaId: venta.id,
        urlCheckout: null,
        ordenId: venta.cobro?.ordenId ?? null,
        yaPagada: true,
      };
    }
    if (venta.estado === EstadoVenta.CANCELADA) {
      throw new BadRequestException('La venta fue cancelada');
    }
    if (
      venta.fechaExpiracion &&
      new Date(venta.fechaExpiracion).getTime() < Date.now()
    ) {
      throw new BadRequestException(
        'La reserva venció. Volvé a seleccionar tus entradas',
      );
    }

    // Reutiliza la order vigente para que reintentos del comprador no generen
    // dos checkout distintos (y un posible pago duplicado).
    if (venta.cobro?.ordenId && venta.cobro.urlCheckout) {
      return {
        ventaId: venta.id,
        urlCheckout: venta.cobro.urlCheckout,
        ordenId: venta.cobro.ordenId,
        yaPagada: false,
      };
    }

    const items = venta.detalleVenta.map((detalle) => {
      const evento = detalle.tarifaEntrada?.evento?.nombre ?? 'Evento';
      const sector = detalle.tarifaEntrada?.sector?.nombre ?? 'General';
      return {
        id: String(detalle.tarifaEntradaId ?? detalle.id),
        title: `${evento} - ${sector}`,
        description: `Compra ${venta.numeroVenta}`,
        quantity: detalle.cantidad,
        unitPrice: Number(detalle.precioUnitario),
      };
    });

    const orden = await this.mercadoPagoService.crearOrden({
      ventaId: venta.id,
      numeroVenta: venta.numeroVenta,
      payerEmail: venta.usuario.email,
      total: Number(venta.total),
      fechaExpiracion: venta.fechaExpiracion,
      items,
    });

    const cobroRepo = this.dataSource.getRepository(Cobro);
    const cobro =
      venta.cobro ??
      cobroRepo.create({
        monto: Number(venta.total),
        estadoCobro: EstadoCobro.PENDIENTE,
      });

    cobro.monto = Number(venta.total);
    cobro.estadoCobro = EstadoCobro.PENDIENTE;
    cobro.ordenId = orden.ordenId;
    cobro.urlCheckout = orden.urlCheckout;
    cobro.estadoExterno = 'order_created';
    cobro.respuestaExterna = orden.respuesta;
    venta.cobro = cobro;
    await this.ventaRepo.save(venta);

    return {
      ventaId: venta.id,
      urlCheckout: orden.urlCheckout,
      ordenId: orden.ordenId,
      yaPagada: false,
    };
  }

  /**
   * Aplica el pago confirmado por Mercado Pago. Es idempotente: los webhooks
   * pueden repetirse y la venta sólo se aprueba una vez.
   */
  async aplicarPagoExterno(pago: PagoExterno): Promise<Venta> {
    let pagoAprobadoAhora = false;

    const venta = await this.dataSource.transaction(async (manager) => {
      if (!pago.referenciaExterna) {
        throw new BadRequestException('El pago no tiene referencia externa');
      }

      // Bloquea la fila de la venta sin unir relaciones para evitar locks en
      // los LEFT JOIN de TypeORM.
      const bloqueada = await manager
        .getRepository(Venta)
        .createQueryBuilder('venta')
        .setLock('pessimistic_write')
        .where('venta.id = :id', { id: pago.referenciaExterna })
        .getOne();

      if (!bloqueada) {
        throw new NotFoundException('Venta no encontrada para el pago');
      }

      let ventaActual = (await this.cargarVenta(bloqueada.id, manager))!;

      if (pago.moneda && pago.moneda !== this.moneda) {
        throw new BadRequestException(
          `La moneda del pago (${pago.moneda}) no coincide con la esperada (${this.moneda})`,
        );
      }
      if (Math.abs(Number(pago.monto) - Number(ventaActual.total)) > 0.01) {
        throw new BadRequestException(
          'El monto del pago no coincide con el total de la venta',
        );
      }

      // Idempotencia: si ya estaba paga, no se vuelve a enviar el correo ni se
      // modifican las entradas.
      if (ventaActual.estado === EstadoVenta.PAGADA) {
        if (
          ventaActual.cobro?.idTransaccion &&
          ventaActual.cobro.idTransaccion !== pago.id
        ) {
          this.logger.warn(
            `La venta ${ventaActual.numeroVenta} ya estaba paga con otro pago (${ventaActual.cobro.idTransaccion}); se ignora ${pago.id}`,
          );
        }
        return ventaActual;
      }

      if (pago.estado === 'PENDIENTE') {
        await this.actualizarCobro(
          manager,
          ventaActual,
          pago,
          EstadoCobro.PENDIENTE,
        );
        await manager.getRepository(Venta).save(ventaActual);
        return ventaActual;
      }

      if (pago.estado === 'RECHAZADO') {
        const entradas = ventaActual.detalleVenta.flatMap(
          (detalle) => detalle.entradas ?? [],
        );
        await this.cambiarEstadoEntradas(
          manager,
          entradas,
          EstadoEntrada.DISPONIBLE,
          true,
        );
        ventaActual.estado = EstadoVenta.CANCELADA;
        ventaActual.fechaExpiracion = null;
        await this.actualizarCobro(
          manager,
          ventaActual,
          pago,
          EstadoCobro.RECHAZADO,
        );
        await manager.getRepository(Venta).save(ventaActual);
        return ventaActual;
      }

      // Pago aprobado. Si la reserva había vencido y las entradas ya se
      // liberaron, intentamos reservarlas de nuevo antes de confirmar.
      if (ventaActual.estado === EstadoVenta.CANCELADA) {
        await this.reservarEntradasFaltantes(manager, ventaActual);
        ventaActual = (await this.cargarVenta(ventaActual.id, manager))!;
      }

      const entradas = ventaActual.detalleVenta.flatMap(
        (detalle) => detalle.entradas ?? [],
      );
      await this.cambiarEstadoEntradas(
        manager,
        entradas,
        EstadoEntrada.VENDIDA,
      );

      ventaActual.estado = EstadoVenta.PAGADA;
      ventaActual.fechaExpiracion = null;
      await this.actualizarCobro(
        manager,
        ventaActual,
        pago,
        EstadoCobro.APROBADO,
      );
      await manager.getRepository(Venta).save(ventaActual);
      pagoAprobadoAhora = true;

      return (await this.cargarVenta(ventaActual.id, manager))!;
    });

    // Fuera de la transacción: un fallo del correo no debe revertir el pago.
    if (pagoAprobadoAhora) {
      try {
        await this.notificadorPago.notificarPagoConfirmado(venta);
      } catch (error) {
        this.logger.error(
          `No se pudo enviar el correo de la venta ${venta.numeroVenta}`,
          error instanceof Error ? error.stack : String(error),
        );
      }
    }

    return venta;
  }

  private async actualizarCobro(
    manager: EntityManager,
    venta: Venta,
    pago: PagoExterno,
    estado: EstadoCobro,
  ): Promise<void> {
    const cobroRepo = manager.getRepository(Cobro);
    const cobro =
      venta.cobro ??
      cobroRepo.create({
        monto: Number(venta.total),
      });

    cobro.monto = Number(venta.total);
    cobro.estadoCobro = estado;
    cobro.idTransaccion = pago.id;
    cobro.estadoExterno = pago.estadoExterno;
    cobro.respuestaExterna = pago.payload;
    if (pago.ordenId) {
      cobro.ordenId = pago.ordenId;
    }
    venta.cobro = await cobroRepo.save(cobro);
  }

  /**
   * Vuelve a reservar las entradas de una venta cancelada cuando el pago se
   * aprueba después del vencimiento. Si ya no hay cupo, el pago queda sin
   * entradas y el error se registra para revisión manual.
   */
  private async reservarEntradasFaltantes(
    manager: EntityManager,
    venta: Venta,
  ): Promise<void> {
    const entradaRepo = manager.getRepository(EntryEntity);
    const cambioRepo = manager.getRepository(CambioEstadoEntradaEntity);

    for (const detalle of venta.detalleVenta) {
      const tarifa = detalle.tarifaEntrada;
      if (!tarifa || !detalle.tarifaEntradaId) continue;

      const faltantes = detalle.cantidad - (detalle.entradas?.length ?? 0);
      if (faltantes <= 0) continue;

      await manager
        .getRepository(SectorEntity)
        .createQueryBuilder('sector')
        .setLock('pessimistic_write')
        .where('sector.id = :sectorId', { sectorId: tarifa.sectorId })
        .getOne();

      const disponibles = await entradaRepo
        .createQueryBuilder('entrada')
        .setLock('pessimistic_write')
        .where('entrada.tarifaEntradaId = :tarifaId', {
          tarifaId: detalle.tarifaEntradaId,
        })
        .andWhere('entrada.estado = :estado', {
          estado: EstadoEntrada.DISPONIBLE,
        })
        .limit(faltantes)
        .getMany();

      const nuevasNecesarias = faltantes - disponibles.length;
      const ahora = new Date();
      const nuevas: EntryEntity[] = [];

      if (nuevasNecesarias > 0) {
        const entradasEnSector = await entradaRepo.count({
          where: {
            sectorId: tarifa.sectorId,
            estado: In([
              EstadoEntrada.DISPONIBLE,
              EstadoEntrada.RESERVADA,
              EstadoEntrada.VENDIDA,
              EstadoEntrada.USADA,
            ]),
          },
        });
        const libresPorCapacidad = Math.max(
          0,
          tarifa.sector.capacidad - entradasEnSector,
        );
        if (nuevasNecesarias > libresPorCapacidad) {
          throw new BadRequestException(
            'El pago se aprobó pero ya no hay entradas disponibles para completar la compra',
          );
        }

        for (let i = 0; i < nuevasNecesarias; i += 1) {
          nuevas.push(
            entradaRepo.create({
              fechaEmision: ahora,
              codigoQR: randomUUID(),
              estado: EstadoEntrada.RESERVADA,
              eventoId: detalle.eventoId ?? tarifa.eventoId,
              sectorId: tarifa.sectorId,
              tarifaEntradaId: detalle.tarifaEntradaId,
              detalleVentaId: detalle.id,
            }),
          );
        }
        if (nuevas.length) await entradaRepo.save(nuevas);
      }

      for (const entrada of disponibles) {
        entrada.estado = EstadoEntrada.RESERVADA;
        entrada.detalleVentaId = detalle.id;
        entrada.codigoQR = entrada.codigoQR ?? randomUUID();
      }
      if (disponibles.length) await entradaRepo.save(disponibles);

      const cambios = [...disponibles, ...nuevas].map((entrada) =>
        cambioRepo.create({
          entradaId: entrada.id,
          estado: EstadoEntrada.RESERVADA,
          fechaHoraInicio: ahora,
          fechaHoraFin: null,
        }),
      );
      await cambioRepo.save(cambios);
    }
  }

  /** Consulta Mercado Pago por si el webhook no llegó. */
  async sincronizarPago(
    ventaId: string,
    usuarioId: string,
    rol: UserRole,
  ): Promise<Venta> {
    const venta = await this.obtenerVenta(ventaId, usuarioId, rol);
    if (venta.estado === EstadoVenta.PAGADA) return venta;

    const ordenId = venta.cobro?.ordenId;
    if (!ordenId) {
      throw new NotFoundException(
        'Esta compra todavía no se inició en Mercado Pago',
      );
    }

    const pago = await this.mercadoPagoService.consultarOrden(ordenId);
    return this.aplicarPagoExterno(pago);
  }

  /** Devuelve el PNG del QR de una entrada ya pagada. */
  async obtenerQrEntrada(
    ventaId: string,
    entradaId: number,
    usuarioId: string,
    rol: UserRole,
  ): Promise<Buffer> {
    const venta = await this.obtenerVenta(ventaId, usuarioId, rol);
    if (venta.estado !== EstadoVenta.PAGADA) {
      throw new BadRequestException('La entrada todavía no está confirmada');
    }

    const entrada = venta.detalleVenta
      .flatMap((detalle) => detalle.entradas ?? [])
      .find((item) => item.id === entradaId);
    if (!entrada || !entrada.codigoQR) {
      throw new NotFoundException('Entrada no encontrada');
    }

    return this.qrService.generarPng(entrada.codigoQR);
  }

  /** Libera entradas de reservas vencidas. */
  async expirarReservasVencidas(): Promise<number> {
    return this.dataSource.transaction(async (manager) => {
      // Bloquea las ventas antes de liberar entradas. Así una confirmación de
      // pago concurrente no puede ser pisada por la expiración de la reserva.
      const vencidas = await manager
        .getRepository(Venta)
        .createQueryBuilder('venta')
        .setLock('pessimistic_write')
        .where('venta.estado = :estado', { estado: EstadoVenta.PENDIENTE_PAGO })
        .andWhere('venta.fechaExpiracion IS NOT NULL')
        .andWhere('venta.fechaExpiracion < :ahora', { ahora: new Date() })
        .getMany();

      for (const vencida of vencidas) {
        const venta = await this.cargarVenta(vencida.id, manager);
        if (!venta || venta.estado !== EstadoVenta.PENDIENTE_PAGO) continue;

        const entradas = venta.detalleVenta.flatMap(
          (detalle) => detalle.entradas ?? [],
        );
        await this.cambiarEstadoEntradas(
          manager,
          entradas,
          EstadoEntrada.DISPONIBLE,
          true,
        );
        venta.estado = EstadoVenta.CANCELADA;
        venta.fechaExpiracion = null;
        await manager.getRepository(Venta).save(venta);
      }

      return vencidas.length;
    });
  }

  async misVentas(usuarioId: string): Promise<Venta[]> {
    await this.expirarReservasVencidas();
    return this.ventaRepo.find({
      where: { usuario: { id: usuarioId } },
      relations: {
        cobro: true,
        detalleVenta: {
          entradas: true,
          evento: { ubicacionEvento: true },
          tarifaEntrada: { sector: true },
        },
      },
      order: { fechaVenta: 'DESC' },
    });
  }

  async findAll(): Promise<Venta[]> {
    return this.ventaRepo.find({
      relations: {
        usuario: true,
        cobro: true,
        detalleVenta: { entradas: true },
      },
      order: { fechaVenta: 'DESC' },
    });
  }

  async obtenerVenta(
    id: string,
    usuarioId: string,
    rol: UserRole,
  ): Promise<Venta> {
    const venta = await this.cargarVenta(id);
    if (!venta) throw new NotFoundException('Venta no encontrada');

    const esAdmin = rol === UserRole.ADMIN || rol === UserRole.SUPERADMIN;
    if (!esAdmin && venta.usuario.id !== usuarioId) {
      throw new NotFoundException('Venta no encontrada');
    }
    return venta;
  }
}
