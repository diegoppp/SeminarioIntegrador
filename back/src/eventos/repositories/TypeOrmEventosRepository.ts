import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { UpdateEventoDto } from '../dto/update-evento.dto';
import { EventoEntity } from '../entities/evento.entity';
import type { CreateEventoData, EventosRepository } from './eventos.repository';

@Injectable()
export class TypeOrmEventosRepository implements EventosRepository {
  constructor(
    @InjectRepository(EventoEntity)
    private readonly eventoRepository: Repository<EventoEntity>,
  ) {}

  async findAll(): Promise<EventoEntity[]> {
    return await this.eventoRepository.find({
      relations: {
        ubicacionEvento: true,
        tipoEvento: true,
        tarifasEntrada: { sector: true },
      },
    });
  }

  async findByOrganizer(organizadorId: string): Promise<EventoEntity[]> {
    return await this.eventoRepository.find({
      where: { organizadorId },
      relations: {
        ubicacionEvento: true,
        tipoEvento: true,
        tarifasEntrada: { sector: true },
      },
      order: { fechaHoraInicio: 'DESC' },
    });
  }

  async findOne(id: number): Promise<EventoEntity | null> {
    const evento = await this.eventoRepository.findOne({
      where: { id },
      relations: {
        ubicacionEvento: true,
        tipoEvento: true,
        tarifasEntrada: { sector: true },
      },
    });
    return evento ?? null;
  }

  async create(data: CreateEventoData): Promise<EventoEntity> {
    const { idUbicacion, ...eventoData } = data;
    //Parsear las fechas a Date porque vienen en formato json
    const evento = this.eventoRepository.create({
      ...eventoData,
      organizadorId: data.organizadorId ?? null,
      organizador: data.organizadorId
        ? ({ id: data.organizadorId } as EventoEntity['organizador'])
        : null,
      ubicacionEvento: { idUbicacion },
      fechaHoraInicio: new Date(data.fechaHoraInicio),
      fechaHoraFin: new Date(data.fechaHoraFin),
    } as Partial<EventoEntity>);

    return await this.eventoRepository.save(evento);
  }

  async update(
    id: number,
    data: UpdateEventoDto,
  ): Promise<EventoEntity | null> {
    const evento = await this.eventoRepository.findOneBy({ id });
    if (!evento) return null;

    const { idUbicacion, ...rest } = data;

    //Parsear las fechas a Date porque vienen en formato json
    Object.assign(evento, {
      ...rest,
      fechaHoraInicio: data.fechaHoraInicio
        ? new Date(data.fechaHoraInicio)
        : evento.fechaHoraInicio,
      fechaHoraFin: data.fechaHoraFin
        ? new Date(data.fechaHoraFin)
        : evento.fechaHoraFin,
    });

    if (idUbicacion) {
      Object.assign(evento, {
        ubicacionEvento: { idUbicacion },
      });
    }

    return await this.eventoRepository.save(evento);
  }

  async updateImage(id: number, imagenArchivo: string): Promise<void> {
    await this.eventoRepository.update(id, { imagenArchivo });
  }

  async remove(id: number): Promise<EventoEntity | null> {
    const evento = await this.eventoRepository.findOneBy({ id });
    if (!evento) return null;

    await this.eventoRepository.remove(evento);
    return evento;
  }
}
