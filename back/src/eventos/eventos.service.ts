import {
  ForbiddenException,
  Inject,
  Injectable,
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

@Injectable()
export class EventosService {
  constructor(
    @Inject(EVENTOS_REPOSITORY)
    private readonly eventosRepository: EventosRepository,
    @InjectRepository(EntryEntity)
    private readonly entradaRepo: Repository<EntryEntity>,
    @InjectRepository(TarifaEntradaEntity)
    private readonly tarifaRepo: Repository<TarifaEntradaEntity>,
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
    return this.eventosRepository.findAll();
  }

  async findOne(id: number): Promise<EventoEntity | null> {
    return this.eventosRepository.findOne(id);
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
    return this.eventosRepository.update(id, updateEventoDto);
  }

  async remove(
    id: number,
    usuarioId: string,
    rol: UserRole,
  ): Promise<EventoEntity | null> {
    await this.obtenerEventoPropio(id, usuarioId, rol);
    return this.eventosRepository.remove(id);
  }

  async obtenerDisponibilidad(eventoId: number) {
    const [total, disponibles, reservadas, vendidas] = await Promise.all([
      this.entradaRepo.count({ where: { eventoId } }),
      this.entradaRepo.count({
        where: { eventoId, estado: EstadoEntrada.DISPONIBLE },
      }),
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
