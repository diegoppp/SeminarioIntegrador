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

@Injectable()
export class SolicitudesService {
  constructor(
    @InjectRepository(SolicitudOrganizadorEntity)
    private readonly solicitudRepository: Repository<SolicitudOrganizadorEntity>,
    @InjectRepository(UserEntity)
    private readonly userRepository: Repository<UserEntity>,
  ) {}

  async crearSolicitud(usuarioId: string, dto: CreateSolicitudeDto) {
    const usuario = await this.userRepository.findOne({ where: { id: usuarioId } });
    if (!usuario) throw new NotFoundException('Usuario no encontrado');

    if ([UserRole.ADMIN, UserRole.SUPERADMIN].includes(usuario.rol)) {
      throw new BadRequestException('Los administradores no necesitan solicitar rol');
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
      const { passwordHash, tokenVerificacionEmail, tokenRecuperacionPassword, tokenRecuperacionExpiracion, ...safeUser } = solicitud.usuario as any;
      (solicitud as any).usuario = safeUser;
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
}
