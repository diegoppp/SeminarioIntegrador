import {
  BadRequestException,
  ForbiddenException,
  Inject,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';
import { CreateEventoDto } from './dto/create-evento.dto';
import { UpdateEventoDto } from './dto/update-evento.dto';
import { EventoEntity } from './entities/evento.entity';
import { EVENTOS_REPOSITORY } from './repositories/eventos.repository';
import type { EventosRepository } from './repositories/eventos.repository';
import { EntryEntity } from '../entradas/entities/entry.entity';
import { EstadoEntrada } from '../entradas/enums/estado-entrada.enum';
import { TarifaEntradaEntity } from '../tarifas-entrada/entities/tarifa-entrada.entity';
import { UserRole } from '../users/enums/rol.enum';
import { SectorEntity } from '../sectores/entities/sector.entity';
import { EstadoEvento } from './enums/estado-evento.enum';
import { mkdir, unlink, writeFile } from 'node:fs/promises';
import { basename, join } from 'node:path';
import { randomUUID } from 'node:crypto';
import { DetalleVenta } from '../venta/entities/detalle-venta.entity';
import { EstadoVenta } from '../venta/enums/estado-venta.enum';

// fechaVenta se guarda en hora UTC. La pasamos a hora argentina antes de sacar
// el día; si no, una venta de las 22 hs contaría para el día siguiente.
const DIA_DE_VENTA = `TO_CHAR(venta.fechaVenta AT TIME ZONE 'UTC' AT TIME ZONE 'America/Argentina/Buenos_Aires', 'YYYY-MM-DD')`;

@Injectable()
export class EventosService {
  private readonly logger = new Logger(EventosService.name);

  constructor(
    @Inject(EVENTOS_REPOSITORY)
    private readonly eventosRepository: EventosRepository,
    @InjectRepository(EntryEntity)
    private readonly entradaRepo: Repository<EntryEntity>,
    @InjectRepository(TarifaEntradaEntity)
    private readonly tarifaRepo: Repository<TarifaEntradaEntity>,
    @InjectRepository(DetalleVenta)
    private readonly detalleVentaRepo: Repository<DetalleVenta>,
  ) {}

  async create(
    createEventoDto: CreateEventoDto,
    organizadorId: string,
  ): Promise<EventoEntity> {
    return this.eventosRepository.create({
      ...createEventoDto,
      organizadorId,
    });
  }

  async findAll(): Promise<EventoEntity[]> {
    const eventos = await this.eventosRepository.findAll();
    const eventosVisibles = eventos.filter(
      (evento) =>
        evento.estadoEvento !== EstadoEvento.CANCELADO &&
        evento.estadoEvento !== EstadoEvento.FINALIZADO,
    );
    return await this.agregarEntradasRestantes(eventosVisibles);
  }

  async findByOrganizer(
    usuarioId: string,
    rol: UserRole,
  ): Promise<EventoEntity[]> {
    if (rol === UserRole.ADMIN || rol === UserRole.SUPERADMIN) {
      const eventos = await this.eventosRepository.findAll();
      return await this.agregarEntradasRestantes(eventos);
    }
    const eventos = await this.eventosRepository.findByOrganizer(usuarioId);
    return await this.agregarEntradasRestantes(eventos);
  }

  async calcularMetricas(organizadorId: string) {
    const [eventos, ventasPorEvento, entradasUsadasPorEvento, filasPorDia] =
      await Promise.all([
        this.eventosRepository.findByOrganizer(organizadorId),
        this.detalleVentaRepo
          .createQueryBuilder('detalle')
          .innerJoin('detalle.evento', 'evento')
          .innerJoin('detalle.venta', 'venta')
          .select('evento.id', 'eventoId')
          .addSelect('SUM(detalle.cantidad)', 'entradasVendidas')
          .addSelect('SUM(detalle.subtotal)', 'ingresosBrutos')
          .where('evento.organizadorId = :organizadorId', { organizadorId })
          .andWhere('venta.estado = :estado', { estado: EstadoVenta.PAGADA })
          .groupBy('evento.id')
          .getRawMany<{
            eventoId: number;
            entradasVendidas: string;
            ingresosBrutos: string;
          }>(),
        this.entradaRepo
          .createQueryBuilder('entrada')
          .innerJoin('entrada.evento', 'evento')
          .innerJoin('entrada.detalleVenta', 'detalle')
          .innerJoin('detalle.venta', 'venta')
          .select('evento.id', 'eventoId')
          .addSelect('COUNT(entrada.id)', 'entradasUsadas')
          .where('evento.organizadorId = :organizadorId', { organizadorId })
          .andWhere('entrada.estado = :estado', { estado: EstadoEntrada.USADA })
          .andWhere('venta.estado = :estadoVenta', {
            estadoVenta: EstadoVenta.PAGADA,
          })
          .groupBy('evento.id')
          .getRawMany<{
            eventoId: number;
            entradasUsadas: string;
          }>(),
        // Entradas vendidas agrupadas por día, para el gráfico de Métricas.
        this.detalleVentaRepo
          .createQueryBuilder('detalle')
          .innerJoin('detalle.evento', 'evento')
          .innerJoin('detalle.venta', 'venta')
          .select(DIA_DE_VENTA, 'fecha')
          .addSelect('SUM(detalle.cantidad)', 'entradasVendidas')
          .where('evento.organizadorId = :organizadorId', { organizadorId })
          .andWhere('venta.estado = :estado', { estado: EstadoVenta.PAGADA })
          .groupBy(DIA_DE_VENTA)
          .getRawMany<{
            fecha: string;
            entradasVendidas: string;
          }>(),
      ]);

    const metricasPorEvento = new Map(
      ventasPorEvento.map((fila) => [
        Number(fila.eventoId),
        {
          entradasVendidas: Number(fila.entradasVendidas),
          ingresosBrutos: Number(fila.ingresosBrutos),
        },
      ]),
    );
    const entradasUsadasPorEventoMap = new Map(
      entradasUsadasPorEvento.map((fila) => [
        Number(fila.eventoId),
        Number(fila.entradasUsadas),
      ]),
    );
    const eventosConMetricas = eventos.map((evento) => ({
      eventoId: evento.id,
      nombre: evento.nombre,
      estadoEvento: evento.estadoEvento,
      fechaHoraInicio: evento.fechaHoraInicio,
      entradasVendidas: metricasPorEvento.get(evento.id)?.entradasVendidas ?? 0,
      entradasUsadas: entradasUsadasPorEventoMap.get(evento.id) ?? 0,
      ingresosBrutos: metricasPorEvento.get(evento.id)?.ingresosBrutos ?? 0,
    }));

    return {
      totalEventos: eventosConMetricas.length,
      entradasVendidas: eventosConMetricas.reduce(
        (total, evento) => total + evento.entradasVendidas,
        0,
      ),
      entradasUsadas: eventosConMetricas.reduce(
        (total, evento) => total + evento.entradasUsadas,
        0,
      ),
      ingresosBrutos: eventosConMetricas.reduce(
        (total, evento) => total + evento.ingresosBrutos,
        0,
      ),
      eventos: eventosConMetricas,
      ventasPorDia: filasPorDia.map((fila) => ({
        fecha: fila.fecha,
        entradasVendidas: Number(fila.entradasVendidas),
      })),
    };
  }

  async findOne(id: number): Promise<EventoEntity | null> {
    const evento = await this.eventosRepository.findOne(id);
    if (!evento) return null;
    const [conDisponibilidad] = await this.agregarEntradasRestantes([evento]);
    return conDisponibilidad;
  }

  async guardarImagen(
    id: number,
    usuarioId: string,
    rol: UserRole,
    buffer: Buffer,
    mimetype: string,
  ): Promise<string> {
    const evento = await this.obtenerEventoPropio(id, usuarioId, rol);
    const extensiones: Record<string, string> = {
      'image/jpeg': 'jpg',
      'image/png': 'png',
      'image/webp': 'webp',
    };
    const extension = extensiones[mimetype];
    if (!extension || !this.esImagenValida(buffer, mimetype)) {
      throw new BadRequestException(
        'El archivo debe ser una imagen JPEG, PNG o WebP válida.',
      );
    }

    const nombreArchivo = `${randomUUID()}.${extension}`;
    const directorio = join(process.cwd(), 'uploads', 'eventos');
    const rutaArchivo = join(directorio, nombreArchivo);
    await mkdir(directorio, { recursive: true });
    await writeFile(rutaArchivo, buffer, { flag: 'wx' });

    try {
      await this.eventosRepository.updateImage(id, nombreArchivo);
    } catch (error) {
      try {
        await unlink(rutaArchivo);
      } catch {
        this.logger.warn(
          `No se pudo limpiar el archivo de imagen del evento ${id}.`,
        );
      }
      throw error;
    }

    if (evento.imagenArchivo) {
      if (basename(evento.imagenArchivo) === evento.imagenArchivo) {
        const rutaAnterior = join(directorio, evento.imagenArchivo);
        try {
          await unlink(rutaAnterior);
        } catch (error) {
          if ((error as NodeJS.ErrnoException).code !== 'ENOENT') {
            this.logger.warn(
              `No se pudo borrar la imagen anterior del evento ${id}.`,
            );
          }
        }
      } else {
        this.logger.warn(
          `La referencia de imagen del evento ${id} no es válida.`,
        );
      }
    }

    return nombreArchivo;
  }

  private esImagenValida(buffer: Buffer, mimetype: string): boolean {
    if (mimetype === 'image/jpeg') {
      return buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
    }
    if (mimetype === 'image/png') {
      return buffer
        .subarray(0, 8)
        .equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]));
    }
    return (
      mimetype === 'image/webp' &&
      buffer.toString('ascii', 0, 4) === 'RIFF' &&
      buffer.toString('ascii', 8, 12) === 'WEBP'
    );
  }

  private async agregarEntradasRestantes(
    eventos: EventoEntity[],
  ): Promise<EventoEntity[]> {
    return await Promise.all(
      eventos.map(async (evento) => {
        const sectores = new Map<number, SectorEntity>();

        for (const tarifa of evento.tarifasEntrada ?? []) {
          if (tarifa.sector) sectores.set(tarifa.sectorId, tarifa.sector);
        }

        let entradasRestantes = 0;
        for (const [sectorId, sector] of sectores) {
          const ocupadas = await this.entradaRepo.count({
            where: {
              eventoId: evento.id,
              sectorId,
              estado: In([
                EstadoEntrada.DISPONIBLE,
                EstadoEntrada.RESERVADA,
                EstadoEntrada.VENDIDA,
                EstadoEntrada.USADA,
              ]),
            },
          });
          entradasRestantes += Math.max(0, sector.capacidad - ocupadas);
        }

        return Object.assign(evento, { entradasRestantes });
      }),
    );
  }

  private async obtenerEventoPropio(
    id: number,
    usuarioId: string,
    rol: UserRole,
  ): Promise<EventoEntity> {
    const evento = await this.eventosRepository.findOne(id);
    if (!evento) {
      throw new NotFoundException('Evento no encontrado');
    }

    const esAdmin = rol === UserRole.ADMIN || rol === UserRole.SUPERADMIN;
    if (!esAdmin && evento.organizadorId !== usuarioId) {
      throw new ForbiddenException('No podés modificar este evento');
    }

    return evento;
  }

  async update(
    id: number,
    updateEventoDto: UpdateEventoDto,
    usuarioId: string,
    rol: UserRole,
  ): Promise<EventoEntity | null> {
    await this.obtenerEventoPropio(id, usuarioId, rol);
    const tieneOperacionesActivas = await this.tieneOperacionesActivas(id);
    const camposSensibles = [
      'fechaHoraInicio',
      'fechaHoraFin',
      'tipoEventoNombre',
      'idUbicacion',
      'estadoEvento',
    ];

    if (
      tieneOperacionesActivas &&
      camposSensibles.some((campo) => campo in updateEventoDto)
    ) {
      throw new ForbiddenException(
        'Este evento tiene entradas reservadas o vendidas. Solicitá la modificación a un administrador.',
      );
    }

    return this.eventosRepository.update(id, updateEventoDto);
  }

  async remove(
    id: number,
    usuarioId: string,
    rol: UserRole,
  ): Promise<EventoEntity | null> {
    await this.obtenerEventoPropio(id, usuarioId, rol);
    if (await this.tieneOperacionesActivas(id)) {
      throw new ForbiddenException(
        'Este evento tiene entradas reservadas o vendidas. Solicitá la cancelación a un administrador.',
      );
    }

    return this.eventosRepository.update(id, {
      estadoEvento: 'CANCELADO',
    });
  }

  async tieneOperacionesActivas(eventoId: number): Promise<boolean> {
    const cantidad = await this.entradaRepo.count({
      where: {
        eventoId,
        estado: In([EstadoEntrada.RESERVADA, EstadoEntrada.VENDIDA]),
      },
    });
    return cantidad > 0;
  }

  async obtenerDisponibilidad(eventoId: number) {
    const evento = await this.eventosRepository.findOne(eventoId);
    const sectores = new Map<number, SectorEntity>();

    for (const tarifa of evento?.tarifasEntrada ?? []) {
      if (tarifa.sector) sectores.set(tarifa.sectorId, tarifa.sector);
    }

    let total = 0;
    let disponibles = 0;
    for (const [sectorId, sector] of sectores) {
      total += sector.capacidad;
      const ocupadas = await this.entradaRepo.count({
        where: {
          eventoId,
          sectorId,
          estado: In([
            EstadoEntrada.DISPONIBLE,
            EstadoEntrada.RESERVADA,
            EstadoEntrada.VENDIDA,
            EstadoEntrada.USADA,
          ]),
        },
      });
      disponibles += Math.max(0, sector.capacidad - ocupadas);
    }

    const [reservadas, vendidas] = await Promise.all([
      this.entradaRepo.count({
        where: { eventoId, estado: EstadoEntrada.RESERVADA },
      }),
      this.entradaRepo.count({
        where: { eventoId, estado: EstadoEntrada.VENDIDA },
      }),
    ]);

    const porcentajeDisponible =
      total === 0 ? 0 : Math.round((disponibles / total) * 100);

    return {
      eventoId,
      total,
      disponibles,
      reservadas,
      vendidas,
      porcentajeDisponible,
    };
  }

  /** Tarifas del evento con cupo real calculado desde entradas y capacidad del sector. */
  async obtenerTarifas(eventoId: number) {
    const tarifas = await this.tarifaRepo.find({
      where: { eventoId },
      relations: { sector: true },
      order: { id: 'ASC' },
    });

    return Promise.all(
      tarifas.map(async (tarifa) => {
        const disponibles = await this.entradaRepo.count({
          where: {
            tarifaEntradaId: tarifa.id,
            estado: EstadoEntrada.DISPONIBLE,
          },
        });
        const entradasEnSector = await this.entradaRepo.count({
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

        return {
          ...tarifa,
          disponibles: disponibles + libresPorCapacidad,
        };
      }),
    );
  }
}
