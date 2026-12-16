import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Req,
  UseGuards,
  UseInterceptors,
  UploadedFile,
  BadRequestException,
} from '@nestjs/common';
import type { Request } from 'express';
import { FileInterceptor } from '@nestjs/platform-express';

import { EventosService } from './eventos.service';
import { CreateEventoDto } from './dto/create-evento.dto';
import { UpdateEventoDto } from './dto/update-evento.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { UserRole } from '../users/enums/rol.enum';

type UsuarioAutenticado = { user: { id: string; role: UserRole } };
type ImagenSubida = { buffer: Buffer; mimetype: string };

const ROLES_ORGANIZADOR = [
  UserRole.ORGANIZADOR,
  UserRole.PRODUCTOR,
  UserRole.ADMIN,
  UserRole.SUPERADMIN,
] as const;

@Controller('eventos')
export class EventosController {
  constructor(private readonly eventosService: EventosService) {}

  @Get('mios')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(...ROLES_ORGANIZADOR)
  findMy(@Req() req: Request & UsuarioAutenticado) {
    return this.eventosService.findByOrganizer(req.user.id, req.user.role);
  }

  @Get('mis-metricas')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(...ROLES_ORGANIZADOR)
  calcularMetricas(@Req() req: Request & UsuarioAutenticado) {
    return this.eventosService.calcularMetricas(req.user.id);
  }

  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(...ROLES_ORGANIZADOR)
  create(
    @Req() req: Request & UsuarioAutenticado,
    @Body() createEventoDto: CreateEventoDto,
  ) {
    return this.eventosService.create(createEventoDto, req.user.id);
  }

  @Post(':id/imagen')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(...ROLES_ORGANIZADOR)
  @UseInterceptors(
    FileInterceptor('imagen', {
      limits: { fileSize: 5 * 1024 * 1024, files: 1 },
      fileFilter: (_req, file, callback) => {
        const formatosPermitidos = ['image/jpeg', 'image/png', 'image/webp'];
        if (!formatosPermitidos.includes(file.mimetype)) {
          callback(
            new BadRequestException(
              'Solo se permiten imágenes JPEG, PNG o WebP.',
            ),
            false,
          );
          return;
        }
        callback(null, true);
      },
    }),
  )
  async guardarImagen(
    @Param('id') id: string,
    @Req() req: Request & UsuarioAutenticado,
    @UploadedFile() imagen?: ImagenSubida,
  ) {
    if (!imagen) throw new BadRequestException('Seleccioná una imagen.');
    const imagenArchivo = await this.eventosService.guardarImagen(
      +id,
      req.user.id,
      req.user.role,
      imagen.buffer,
      imagen.mimetype,
    );
    return { imagenArchivo };
  }

  @Get()
  findAll() {
    return this.eventosService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.eventosService.findOne(+id);
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(...ROLES_ORGANIZADOR)
  update(
    @Param('id') id: string,
    @Req() req: Request & UsuarioAutenticado,
    @Body() updateEventoDto: UpdateEventoDto,
  ) {
    return this.eventosService.update(
      +id,
      updateEventoDto,
      req.user.id,
      req.user.role,
    );
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(...ROLES_ORGANIZADOR)
  remove(@Param('id') id: string, @Req() req: Request & UsuarioAutenticado) {
    return this.eventosService.remove(+id, req.user.id, req.user.role);
  }

  @Get(':id/disponibilidad')
  obtenerDisponibilidad(@Param('id') id: string) {
    return this.eventosService.obtenerDisponibilidad(+id);
  }

  @Get(':id/tarifas')
  obtenerTarifas(@Param('id') id: string) {
    return this.eventosService.obtenerTarifas(+id);
  }
}
