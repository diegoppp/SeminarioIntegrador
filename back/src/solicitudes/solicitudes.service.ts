import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ConflictException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { SolicitudOrganizadorEntity } from './entities/solicitude.entity';
import { EstadoSolicitud } from './enums/solicitud.enum';
import { UserEntity } from '../users/entities/user.entity';
import { UserRole } from '../users/enums/rol.enum';
import { CreateSolicitudeDto } from './dto/create-solicitude.dto';
import { ResolverSolicitudDto } from './dto/resolver-solicitud.dto';
import { SolicitudEventoEntity } from './entities/solicitud-evento.entity';
import { CreateSolicitudEventoDto } from './dto/create-solicitud-evento.dto';
import { ResolverSolicitudEventoDto } from './dto/resolver-solicitud-evento.dto';
import { TipoSolicitudEvento } from './enums/tipo-solicitud-evento.enum';
import { EventoEntity } from '../eventos/entities/evento.entity';
import { EstadoEvento } from '../eventos/enums/estado-evento.enum';

@Injectable()
export class SolicitudesService {
  constructor(
    @InjectRepository(SolicitudOrganizadorEntity)
    private readonly solicitudRepository: Repository<SolicitudOrganizadorEntity>,
    @InjectRepository(UserEntity)
    private readonly userRepository: Repository<UserEntity>,
    @InjectRepository(SolicitudEventoEntity)
    private readonly solicitudEventoRepository: Repository<SolicitudEventoEntity>,
    @InjectRepository(EventoEntity)
    private readonly eventoRepository: Repository<EventoEntity>,
  ) {}

  async crearSolicitud(usuarioId: string, dto: CreateSolicitudeDto) {
    const usuario = await this.userRepository.findOne({
      where: { id: usuarioId },
    });
    if (!usuario) throw new NotFoundException('Usuario no encontrado');

    if ([UserRole.ADMIN, UserRole.SUPERADMIN].includes(usuario.rol)) {
      throw new BadRequestException(
        'Los administradores no necesitan solicitar rol',
      );
    }

    if (usuario.rol === dto.rolSolicitado) {
      throw new BadRequestException('Ya tenés ese rol asignado');
    }

    const pendiente = await this.solicitudRepository.findOne({
      where: { usuario: { id: usuarioId }, estado: EstadoSolicitud.PENDIENTE },
      relations: { usuario: true },
    });
    if (pendiente) {
      throw new ConflictException('Ya tenés una solicitud pendiente');
    }

    const nuevaSolicitud = this.solicitudRepository.create({
      usuario,
      rolSolicitado: dto.rolSolicitado,
      motivo: dto.motivo ?? null,
      estado: EstadoSolicitud.PENDIENTE,
    });

    return this.sanitize(await this.solicitudRepository.save(nuevaSolicitud));
  }

  private sanitize(solicitud: SolicitudOrganizadorEntity) {
    if (solicitud.usuario) {
      const safeUser = {
        id: solicitud.usuario.id,
        nombre: solicitud.usuario.nombre,
        apellido: solicitud.usuario.apellido,
        dni: solicitud.usuario.dni,
        fechaNacimiento: solicitud.usuario.fechaNacimiento,
        provincia: solicitud.usuario.provincia,
        email: solicitud.usuario.email,
        telefono: solicitud.usuario.telefono,
        rol: solicitud.usuario.rol,
        emailVerificado: solicitud.usuario.emailVerificado,
        creadoEn: solicitud.usuario.creadoEn,
      };
      Object.assign(solicitud, { usuario: safeUser });
    }
    return solicitud;
  }

  async misSolicitudes(usuarioId: string) {
    const solicitudes = await this.solicitudRepository.find({
      where: { usuario: { id: usuarioId } },
      relations: { usuario: true },
      order: { fechaCreacion: 'DESC' },
    });
    return solicitudes.map((s) => this.sanitize(s));
  }

  async findAll() {
    const solicitudes = await this.solicitudRepository.find({
      relations: { usuario: true },
      order: { fechaCreacion: 'DESC' },
    });
    return solicitudes.map((s) => this.sanitize(s));
  }

  async resolverSolicitud(solicitudId: string, dto: ResolverSolicitudDto) {
    const solicitud = await this.solicitudRepository.findOne({
      where: { id: solicitudId },
      relations: { usuario: true },
    });

    if (!solicitud) throw new NotFoundException('Solicitud no encontrada');
    if (solicitud.estado !== EstadoSolicitud.PENDIENTE) {
      throw new BadRequestException('La solicitud ya fue resuelta');
    }

    solicitud.estado = dto.estado;
    solicitud.fechaResolucion = new Date();
    solicitud.comentarioAdmin = dto.comentarioAdmin ?? null;

    if (dto.estado === EstadoSolicitud.APROBADA) {
      solicitud.usuario.rol = solicitud.rolSolicitado;
      await this.userRepository.save(solicitud.usuario);
    }

    return this.sanitize(await this.solicitudRepository.save(solicitud));
  }

  async crearSolicitudEvento(usuarioId: string, dto: CreateSolicitudEventoDto) {
    const evento = await this.eventoRepository.findOne({
      where: { id: dto.eventoId },
      relations: { ubicacionEvento: true, tipoEvento: true },
    });
    if (!evento) throw new NotFoundException('Evento no encontrado');
    if (evento.organizadorId !== usuarioId) {
      throw new BadRequestException(
        'Solo podés solicitar cambios de tus eventos',
      );
    }

    if (dto.tipo === TipoSolicitudEvento.EDITAR) {
      if (!dto.cambios || Object.keys(dto.cambios).length === 0) {
        throw new BadRequestException(
          'Indicá al menos un cambio para solicitar',
        );
      }
    }

    const pendiente = await this.solicitudEventoRepository.findOne({
      where: {
        eventoId: dto.eventoId,
        tipo: dto.tipo,
        estado: EstadoSolicitud.PENDIENTE,
      },
    });
    if (pendiente) {
      throw new ConflictException(
        'Ya existe una solicitud pendiente para este evento',
      );
    }

    const solicitud = this.solicitudEventoRepository.create({
      evento,
      eventoId: evento.id,
      usuario: { id: usuarioId } as UserEntity,
      tipo: dto.tipo,
      motivo: dto.motivo,
      cambios:
        dto.tipo === TipoSolicitudEvento.EDITAR ? (dto.cambios ?? null) : null,
      estado: EstadoSolicitud.PENDIENTE,
      fechaResolucion: null,
      comentarioAdmin: null,
    });

    return await this.solicitudEventoRepository.save(solicitud);
  }

  async misSolicitudesEvento(usuarioId: string) {
    return await this.solicitudEventoRepository.find({
      where: { usuario: { id: usuarioId } },
      relations: { evento: true, usuario: true },
      order: { fechaCreacion: 'DESC' },
    });
  }

  async findAllSolicitudesEvento() {
    return await this.solicitudEventoRepository.find({
      relations: { evento: true, usuario: true },
      order: { fechaCreacion: 'DESC' },
    });
  }

  async resolverSolicitudEvento(
    solicitudId: string,
    dto: ResolverSolicitudEventoDto,
  ) {
    const solicitud = await this.solicitudEventoRepository.findOne({
      where: { id: solicitudId },
      relations: { evento: true, usuario: true },
    });
    if (!solicitud) throw new NotFoundException('Solicitud no encontrada');
    if (solicitud.estado !== EstadoSolicitud.PENDIENTE) {
      throw new BadRequestException('La solicitud ya fue resuelta');
    }

    if (dto.estado === EstadoSolicitud.APROBADA) {
      if (solicitud.tipo === TipoSolicitudEvento.CANCELAR) {
        solicitud.evento.estadoEvento = EstadoEvento.CANCELADO;
        await this.eventoRepository.save(solicitud.evento);
      } else {
        const cambios = solicitud.cambios ?? {};
        const allowed = [
          'nombre',
          'descripcion',
          'fechaHoraInicio',
          'fechaHoraFin',
          'tipoEventoNombre',
          'idUbicacion',
          'estadoEvento',
        ] as const;

        const aplicables = Object.fromEntries(
          Object.entries(cambios).filter(([key]) =>
            allowed.includes(key as (typeof allowed)[number]),
          ),
        );

        if (typeof aplicables.fechaHoraInicio === 'string') {
          aplicables.fechaHoraInicio = new Date(aplicables.fechaHoraInicio);
        }
        if (typeof aplicables.fechaHoraFin === 'string') {
          aplicables.fechaHoraFin = new Date(aplicables.fechaHoraFin);
        }

        const idUbicacion =
          typeof aplicables.idUbicacion === 'number'
            ? aplicables.idUbicacion
            : null;
        delete aplicables.idUbicacion;

        Object.assign(solicitud.evento, aplicables);
        if (idUbicacion) {
          solicitud.evento.ubicacionEvento = {
            idUbicacion,
          } as EventoEntity['ubicacionEvento'];
        }

        await this.eventoRepository.save(solicitud.evento);
      }
    }

    solicitud.estado = dto.estado;
    solicitud.fechaResolucion = new Date();
    solicitud.comentarioAdmin = dto.comentarioAdmin ?? null;
    return await this.solicitudEventoRepository.save(solicitud);
  }
}
