import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { EventoEntity } from '../eventos/entities/evento.entity';
import { EstadoEvento } from '../eventos/enums/estado-evento.enum';
import { EventosService } from '../eventos/eventos.service';
import { FavoritoEntity } from './entities/favorito.entity';

// Puntos que suma un evento por cada favorito al que se parece
const PUNTOS_MISMO_TIPO = 3;
const PUNTOS_MISMO_LUGAR = 2;
const PUNTOS_PRECIO_PARECIDO = 1;

// Dos precios son parecidos si la diferencia es de hasta un 25 %
const DIFERENCIA_DE_PRECIO = 0.25;

const CANTIDAD_A_MOSTRAR = 3;

export type EventoRecomendado = EventoEntity & { puntos: number };

export interface Recomendaciones {
  motivo: 'favoritos' | 'populares';
  eventos: EventoRecomendado[];
}

@Injectable()
export class RecomendacionesService {
  constructor(
    @InjectRepository(FavoritoEntity)
    private readonly favoritoRepo: Repository<FavoritoEntity>,
    private readonly eventosService: EventosService,
  ) {}

  /**
   * Eventos parecidos a los favoritos del usuario. Si no tiene favoritos, o
   * ninguno se parece, devuelve los más guardados por todos.
   */
  async recomendar(usuarioId: string): Promise<Recomendaciones> {
    // Trae también los favoritos que ya pasaron: siguen diciendo qué le gusta
    const favoritos = await this.favoritoRepo.find({
      where: { usuarioId },
      relations: { evento: { ubicacionEvento: true, tarifasEntrada: true } },
    });
    const idsFavoritos = new Set(favoritos.map((f) => f.eventoId));
    const ahora = new Date();

    const candidatos = (await this.eventosService.findAll()).filter(
      (evento) =>
        evento.estadoEvento === EstadoEvento.ACTIVO &&
        evento.fechaHoraInicio > ahora &&
        !idsFavoritos.has(evento.id),
    );

    const parecidos = this.elegirMejores(candidatos, (evento) =>
      favoritos.reduce(
        (total, favorito) =>
          total + this.calcularPuntos(evento, favorito.evento),
        0,
      ),
    );
    if (parecidos.length) return { motivo: 'favoritos', eventos: parecidos };

    const vecesGuardado = await this.contarVecesGuardado();
    return {
      motivo: 'populares',
      eventos: this.elegirMejores(
        candidatos,
        (evento) => vecesGuardado.get(evento.id) ?? 0,
      ),
    };
  }

  /** Compara un evento con un favorito y suma puntos por cada coincidencia. */
  private calcularPuntos(evento: EventoEntity, favorito: EventoEntity): number {
    let puntos = 0;
    if (evento.tipoEventoNombre === favorito.tipoEventoNombre) {
      puntos += PUNTOS_MISMO_TIPO;
    }
    if (this.esMismoLugar(evento, favorito)) puntos += PUNTOS_MISMO_LUGAR;
    if (this.esPrecioParecido(evento, favorito)) {
      puntos += PUNTOS_PRECIO_PARECIDO;
    }
    return puntos;
  }

  // Se compara el nombre y no el id, porque al crear un evento se puede cargar
  // de nuevo un lugar que ya existía, y queda con otro id.
  private esMismoLugar(a: EventoEntity, b: EventoEntity): boolean {
    const lugarA = a.ubicacionEvento?.nombre.trim().toLowerCase();
    const lugarB = b.ubicacionEvento?.nombre.trim().toLowerCase();
    return !!lugarA && lugarA === lugarB;
  }

  private esPrecioParecido(evento: EventoEntity, favorito: EventoEntity) {
    const precio = this.precioMinimo(evento);
    const precioFavorito = this.precioMinimo(favorito);
    if (precio === null || precioFavorito === null) return false;
    return (
      Math.abs(precio - precioFavorito) <= precioFavorito * DIFERENCIA_DE_PRECIO
    );
  }

  /** La entrada más barata del evento, o null si no tiene tarifas. */
  private precioMinimo(evento: EventoEntity): number | null {
    const precios = (evento.tarifasEntrada ?? []).map((t) => Number(t.monto));
    return precios.length ? Math.min(...precios) : null;
  }

  /** Los de más puntos primero; si empatan, el que ocurre antes. */
  private elegirMejores(
    eventos: EventoEntity[],
    puntaje: (evento: EventoEntity) => number,
  ): EventoRecomendado[] {
    return eventos
      .map((evento) => Object.assign(evento, { puntos: puntaje(evento) }))
      .filter((evento) => evento.puntos > 0)
      .sort(
        (a, b) =>
          b.puntos - a.puntos ||
          a.fechaHoraInicio.getTime() - b.fechaHoraInicio.getTime(),
      )
      .slice(0, CANTIDAD_A_MOSTRAR);
  }

  /** Cuántos usuarios guardaron cada evento. */
  private async contarVecesGuardado(): Promise<Map<number, number>> {
    const filas = await this.favoritoRepo
      .createQueryBuilder('favorito')
      .select('favorito.eventoId', 'eventoId')
      .addSelect('COUNT(*)', 'cantidad')
      .groupBy('favorito.eventoId')
      .getRawMany<{ eventoId: number; cantidad: string }>();
    return new Map(filas.map((f) => [Number(f.eventoId), Number(f.cantidad)]));
  }
}
