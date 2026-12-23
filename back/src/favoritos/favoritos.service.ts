import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { EventoEntity } from '../eventos/entities/evento.entity';
import { EventosService } from '../eventos/eventos.service';
import { FavoritoEntity } from './entities/favorito.entity';

@Injectable()
export class FavoritosService {
  constructor(
    @InjectRepository(FavoritoEntity)
    private readonly favoritoRepo: Repository<FavoritoEntity>,
    private readonly eventosService: EventosService,
  ) {}

  /** Eventos favoritos del usuario, del último guardado al más viejo. */
  async listar(usuarioId: string): Promise<EventoEntity[]> {
    const favoritos = await this.favoritoRepo.find({
      where: { usuarioId },
      order: { creadoEn: 'DESC' },
    });
    if (!favoritos.length) return [];

    // findAll ya saca los eventos cancelados y finalizados, igual que el inicio
    const eventos = await this.eventosService.findAll();
    const eventosPorId = new Map(eventos.map((evento) => [evento.id, evento]));

    return favoritos
      .map((favorito) => eventosPorId.get(favorito.eventoId))
      .filter((evento) => evento !== undefined);
  }

  async agregar(usuarioId: string, eventoId: number) {
    const evento = await this.eventosService.findOne(eventoId);
    if (!evento) throw new NotFoundException('Evento no encontrado');

    // orIgnore: si ya era favorito, la base no hace nada y no da error
    await this.favoritoRepo
      .createQueryBuilder()
      .insert()
      .values({ usuarioId, eventoId })
      .orIgnore()
      .execute();

    return { eventoId, favorito: true };
  }

  async quitar(usuarioId: string, eventoId: number) {
    await this.favoritoRepo.delete({ usuarioId, eventoId });
    return { eventoId, favorito: false };
  }
}
