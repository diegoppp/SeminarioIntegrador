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
} from '@nestjs/common';
import type { Request } from 'express';

import { EventosService } from './eventos.service';
import { CreateEventoDto } from './dto/create-evento.dto';
import { UpdateEventoDto } from './dto/update-evento.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { UserRole } from '../users/enums/rol.enum';

type UsuarioAutenticado = { user: { id: string; role: UserRole } };

const ROLES_ORGANIZADOR = [
  UserRole.ORGANIZADOR,
  UserRole.PRODUCTOR,
  UserRole.ADMIN,
  UserRole.SUPERADMIN,
] as const;

@Controller('eventos')
export class EventosController {
  constructor(private readonly eventosService: EventosService) {}

  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(...ROLES_ORGANIZADOR)
  create(
    @Req() req: Request & UsuarioAutenticado,
    @Body() createEventoDto: CreateEventoDto,
  ) {
    return this.eventosService.create(createEventoDto, req.user.id);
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
