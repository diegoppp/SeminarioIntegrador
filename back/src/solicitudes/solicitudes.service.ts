// src/solicitudes/solicitudes.service.ts
import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import {
  SolicitudOrganizadorEntity,
  EstadoSolicitud,
} from './entities/solicitude.entity';
import { UserEntity } from '../users/entities/user.entity';
import { UserRole } from '../users/enums/rol.enum';

@Injectable()
export class SolicitudesService {
  constructor(
    @InjectRepository(SolicitudOrganizadorEntity)
    private readonly solicitudRepository: Repository<SolicitudOrganizadorEntity>,
    @InjectRepository(UserEntity)
    private readonly userRepository: Repository<UserEntity>,
  ) {}

  // A. El Usuario común envía la solicitud llenando el formulario
  async crearSolicitud(
    usuarioId: string,
    motivo: string,
  ): Promise<SolicitudOrganizadorEntity> {
    const usuario = await this.userRepository.findOne({
      where: { id: usuarioId },
    });
    if (!usuario) throw new NotFoundException('Usuario no encontrado');

    if (
      usuario.rol === UserRole.ORGANIZADOR ||
      usuario.rol === UserRole.SUPERADMIN
    ) {
      throw new BadRequestException(
        'El usuario ya cuenta con permisos elevados',
      );
    }

    const nuevaSolicitud = this.solicitudRepository.create({
      usuario,
      motivo,
    });

    return await this.solicitudRepository.save(nuevaSolicitud);
  }

  // B. El SuperAdmin aprueba la solicitud y actualiza el rol del usuario
  async aprobarSolicitud(solicitudId: string): Promise<UserEntity> {
    const solicitud = await this.solicitudRepository.findOne({
      where: { id: solicitudId },
      relations: { usuario: true },
    });

    if (!solicitud) throw new NotFoundException('Solicitud no encontrada');

    // 1. Cambiar estado de la solicitud
    solicitud.estado = EstadoSolicitud.APROBADA;
    await this.solicitudRepository.save(solicitud);

    // 2. Asignar el rol ORGANIZADOR al usuario
    const usuario = solicitud.usuario;
    usuario.rol = UserRole.ORGANIZADOR;

    return await this.userRepository.save(usuario);
  }
}
