import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectDataSource } from '@nestjs/typeorm';
import { DataSource, IsNull } from 'typeorm';
import { CreateEntryDto } from './dto/create-entry.dto';
import { UpdateEntryDto } from './dto/update-entry.dto';
import { ValidarEntradaDto } from './dto/validar-entrada.dto';
import { EntryEntity } from './entities/entry.entity';
import { EventoEntity } from '../eventos/entities/evento.entity';
import { CambioEstadoEntradaEntity } from './entities/cambio-estado-entrada.entity';
import { EstadoEntrada } from './enums/estado-entrada.enum';
import { EstadoEvento } from '../eventos/enums/estado-evento.enum';
import { DetalleVenta } from '../venta/entities/detalle-venta.entity';
import { EstadoVenta } from '../venta/enums/estado-venta.enum';
import { UserRole } from '../users/enums/rol.enum';

@Injectable()
export class EntriesService {
  constructor(
    @InjectDataSource()
    private readonly dataSource: DataSource,
  ) {}

  async validarEntrada(
    dto: ValidarEntradaDto,
    usuarioId: string,
    rol: UserRole,
  ) {
    return this.dataSource.transaction(async (manager) => {
      const evento = await manager
        .getRepository(EventoEntity)
        .findOneBy({ id: dto.eventoId });
      if (!evento) throw new NotFoundException('Evento no encontrado.');

      const esAdmin = rol === UserRole.ADMIN || rol === UserRole.SUPERADMIN;
      if (!esAdmin && evento.organizadorId !== usuarioId) {
        throw new ForbiddenException(
          'No podés validar entradas de este evento.',
        );
      }
      if (
        evento.estadoEvento === EstadoEvento.CANCELADO ||
        evento.estadoEvento === EstadoEvento.FINALIZADO
      ) {
        throw new BadRequestException('Este evento no admite validaciones.');
      }

      const entradaRepository = manager.getRepository(EntryEntity);
      const entrada = await entradaRepository
        .createQueryBuilder('entrada')
        .setLock('pessimistic_write')
        .where('entrada.codigoQR = :codigoQR', { codigoQR: dto.codigoQR })
        .getOne();

      if (!entrada) throw new NotFoundException('Código QR inválido.');
      if (entrada.eventoId !== dto.eventoId) {
        throw new BadRequestException('La entrada pertenece a otro evento.');
      }
      if (entrada.estado === EstadoEntrada.USADA) {
        throw new ConflictException('Esta entrada ya fue utilizada.');
      }
      if (entrada.estado !== EstadoEntrada.VENDIDA || !entrada.detalleVentaId) {
        throw new BadRequestException(
          'La entrada no está pagada o no es válida.',
        );
      }

      const detalle = await manager.getRepository(DetalleVenta).findOne({
        where: { id: entrada.detalleVentaId },
        relations: { venta: true },
      });
      if (detalle?.venta?.estado !== EstadoVenta.PAGADA) {
        throw new BadRequestException(
          'La compra de esta entrada no está pagada.',
        );
      }

      const ahora = new Date();
      const cambiosRepository = manager.getRepository(
        CambioEstadoEntradaEntity,
      );
      const cambiosVigentes = await cambiosRepository.find({
        where: { entradaId: entrada.id, fechaHoraFin: IsNull() },
      });
      for (const cambio of cambiosVigentes) cambio.fechaHoraFin = ahora;
      if (cambiosVigentes.length) await cambiosRepository.save(cambiosVigentes);

      entrada.estado = EstadoEntrada.USADA;
      await entradaRepository.save(entrada);
      await cambiosRepository.save(
        cambiosRepository.create({
          entradaId: entrada.id,
          estado: EstadoEntrada.USADA,
          fechaHoraInicio: ahora,
          fechaHoraFin: null,
        }),
      );

      return {
        validada: true,
        entradaId: entrada.id,
        eventoNombre: evento.nombre,
        mensaje: 'Entrada válida. Acceso autorizado.',
      };
    });
  }

  create(createEntryDto: CreateEntryDto) {
    return 'This action adds a new entry';
  }

  findAll() {
    return `This action returns all entries`;
  }

  findOne(id: number) {
    return `This action returns a #${id} entry`;
  }

  update(id: number, updateEntryDto: UpdateEntryDto) {
    return `This action updates a #${id} entry`;
  }

  remove(id: number) {
    return `This action removes a #${id} entry`;
  }
}

export { EntriesService as EntradasService };
