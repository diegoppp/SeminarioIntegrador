import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, LessThan, Not, Repository } from 'typeorm';
import { EventoEntity } from '../eventos/entities/evento.entity';
import { EstadoEvento } from '../eventos/enums/estado-evento.enum';
import { DetalleVenta } from '../venta/entities/detalle-venta.entity';
import { EstadoVenta } from '../venta/enums/estado-venta.enum';
import { CreateResenaDto } from './dto/create-resena.dto';
import { ResenaEntity } from './entities/resena.entity';

const TRES_HORAS_EN_MS = 3 * 60 * 60 * 1000;
const CODIGO_CLAVE_DUPLICADA = '23505';
const CANTIDAD_A_MOSTRAR = 5;

@Injectable()
export class ResenasService {
  constructor(
    @InjectRepository(ResenaEntity)
    private readonly resenaRepo: Repository<ResenaEntity>,
    @InjectRepository(EventoEntity)
    private readonly eventoRepo: Repository<EventoEntity>,
    @InjectRepository(DetalleVenta)
    private readonly detalleVentaRepo: Repository<DetalleVenta>,
  ) {}

  async listarMias(usuarioId: string) {
    const compras = await this.detalleVentaRepo.find({
      where: {
        venta: { usuario: { id: usuarioId }, estado: EstadoVenta.PAGADA },
        evento: {
          estadoEvento: Not(EstadoEvento.CANCELADO),
          fechaHoraFin: LessThan(this.obtenerHoraArgentina()),
        },
      },
      relations: { evento: true },
      order: { evento: { fechaHoraFin: 'DESC' } },
    });

    const eventos = new Map<number, EventoEntity>();
    for (const { evento } of compras) {
      if (evento) eventos.set(evento.id, evento);
    }
    if (!eventos.size) return [];

    const resenas = await this.resenaRepo.find({
      where: { eventoId: In([...eventos.keys()]) },
    });

    return [...eventos.values()].map((evento) => {
      const delEvento = resenas.filter((r) => r.eventoId === evento.id);
      const mia = delEvento.find((r) => r.usuarioId === usuarioId);
      return {
        eventoId: evento.id,
        nombre: evento.nombre,
        fechaHoraInicio: evento.fechaHoraInicio,
        cantidad: delEvento.length,
        promedio: this.calcularPromedio(delEvento),
        miResena: mia
          ? { puntuacion: mia.puntuacion, comentario: mia.comentario }
          : null,
      };
    });
  }

  async listarDelOrganizador(eventoId: number) {
    const evento = await this.buscarEvento(eventoId);
    const resenas = await this.resenaRepo.find({
      where: evento.organizadorId
        ? { evento: { organizadorId: evento.organizadorId } }
        : { eventoId },
      relations: { usuario: true, evento: true },
      order: { creadoEn: 'DESC' },
    });

    return {
      cantidad: resenas.length,
      promedio: this.calcularPromedio(resenas),
      resenas: resenas.slice(0, CANTIDAD_A_MOSTRAR).map((resena) => ({
        id: `${resena.eventoId}-${resena.usuarioId}`,
        autor: `${resena.usuario.nombre} ${resena.usuario.apellido.charAt(0)}.`,
        evento: resena.evento.nombre,
        puntuacion: resena.puntuacion,
        comentario: resena.comentario,
        creadoEn: resena.creadoEn,
      })),
    };
  }

  async crear(usuarioId: string, eventoId: number, dto: CreateResenaDto) {
    const evento = await this.buscarEvento(eventoId);

    const compro = await this.detalleVentaRepo.exists({
      where: {
        eventoId,
        venta: { usuario: { id: usuarioId }, estado: EstadoVenta.PAGADA },
      },
    });
    if (!compro) {
      throw new ForbiddenException(
        'Solo puede opinar quien compró una entrada para este evento.',
      );
    }
    if (evento.estadoEvento === EstadoEvento.CANCELADO) {
      throw new BadRequestException('El evento fue cancelado.');
    }
    if (evento.fechaHoraFin >= this.obtenerHoraArgentina()) {
      throw new BadRequestException(
        'Vas a poder dejar tu reseña cuando termine el evento.',
      );
    }

    const { puntuacion, comentario } = dto;
    try {
      await this.resenaRepo.insert({
        usuarioId,
        eventoId,
        puntuacion,
        comentario,
      });
    } catch (error) {
      if ((error as { code?: string }).code === CODIGO_CLAVE_DUPLICADA) {
        throw new ConflictException('Ya dejaste tu reseña para este evento.');
      }
      throw error;
    }

    return { eventoId, puntuacion, comentario };
  }

  private async buscarEvento(id: number): Promise<EventoEntity> {
    const evento = await this.eventoRepo.findOneBy({ id });
    if (!evento) throw new NotFoundException('Evento no encontrado');
    return evento;
  }

  private obtenerHoraArgentina(): Date {
    return new Date(Date.now() - TRES_HORAS_EN_MS);
  }

  private calcularPromedio(resenas: ResenaEntity[]): number | null {
    if (!resenas.length) return null;
    const suma = resenas.reduce((total, r) => total + r.puntuacion, 0);
    return Math.round((suma / resenas.length) * 10) / 10;
  }
}
