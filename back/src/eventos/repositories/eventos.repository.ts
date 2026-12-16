import { CreateEventoDto } from '../dto/create-evento.dto';
import { UpdateEventoDto } from '../dto/update-evento.dto';
import { EventoEntity } from '../entities/evento.entity';

export const EVENTOS_REPOSITORY = 'EVENTOS_REPOSITORY';

export type CreateEventoData = CreateEventoDto & { organizadorId?: string };

export interface EventosRepository {
  findAll(): Promise<EventoEntity[]>;
  findByOrganizer(organizadorId: string): Promise<EventoEntity[]>;
  findOne(id: number): Promise<EventoEntity | null>;
  create(data: CreateEventoData): Promise<EventoEntity>;
  update(id: number, data: UpdateEventoDto): Promise<EventoEntity | null>;
  updateImage(id: number, imagenArchivo: string): Promise<void>;
  remove(id: number): Promise<EventoEntity | null>;
}
