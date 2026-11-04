import { Inject, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateEventoDto } from './dto/create-evento.dto';
import { UpdateEventoDto } from './dto/update-evento.dto';
import { EventoEntity } from './entities/evento.entity';
import { EVENTOS_REPOSITORY } from './repositories/eventos.repository';
import type { EventosRepository } from './repositories/eventos.repository';
import { EntryEntity } from '../entradas/entities/entry.entity';
import { EstadoEntrada } from '../entradas/enums/estado-entrada.enum';

@Injectable()
export class EventosService {
  constructor(
    @Inject(EVENTOS_REPOSITORY)
    private readonly eventosRepository: EventosRepository,
    @InjectRepository(EntryEntity)
    private readonly entradaRepo: Repository<EntryEntity>,
  ) {}

  async create(createEventoDto: CreateEventoDto): Promise<EventoEntity> {
    return this.eventosRepository.create(createEventoDto);
  }

  async findAll(): Promise<EventoEntity[]> {
    return this.eventosRepository.findAll();
  }

  async findOne(id: number): Promise<EventoEntity | null> {
    return this.eventosRepository.findOne(id);
  }

  async update(
    id: number,
    updateEventoDto: UpdateEventoDto,
  ): Promise<EventoEntity | null> {
    return this.eventosRepository.update(id, updateEventoDto);
  }

  async remove(id: number): Promise<EventoEntity | null> {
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
}
