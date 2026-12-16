import {
  Controller,
  Post,
  Patch,
  Get,
  Param,
  Body,
  Request,
  UseGuards,
} from '@nestjs/common';
import { SolicitudesService } from './solicitudes.service';
import { CreateSolicitudeDto } from './dto/create-solicitude.dto';
import { ResolverSolicitudDto } from './dto/resolver-solicitud.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { UserRole } from '../users/enums/rol.enum';
import { CreateSolicitudEventoDto } from './dto/create-solicitud-evento.dto';
import { ResolverSolicitudEventoDto } from './dto/resolver-solicitud-evento.dto';

@Controller('solicitudes')
@UseGuards(JwtAuthGuard, RolesGuard)
export class SolicitudesController {
  constructor(private readonly solicitudesService: SolicitudesService) {}

  @Post('evento')
  @Roles(
    UserRole.ORGANIZADOR,
    UserRole.PRODUCTOR,
    UserRole.ADMIN,
    UserRole.SUPERADMIN,
  )
  crearSolicitudEvento(
    @Request() req: Request & { user: { id: string } },
    @Body() dto: CreateSolicitudEventoDto,
  ) {
    return this.solicitudesService.crearSolicitudEvento(req.user.id, dto);
  }

  @Get('evento/mias')
  misSolicitudesEvento(@Request() req: Request & { user: { id: string } }) {
    return this.solicitudesService.misSolicitudesEvento(req.user.id);
  }

  @Get('evento')
  @Roles(UserRole.ADMIN, UserRole.SUPERADMIN)
  findAllSolicitudesEvento() {
    return this.solicitudesService.findAllSolicitudesEvento();
  }

  @Patch('evento/:id/resolver')
  @Roles(UserRole.ADMIN, UserRole.SUPERADMIN)
  resolverSolicitudEvento(
    @Param('id') id: string,
    @Body() dto: ResolverSolicitudEventoDto,
  ) {
    return this.solicitudesService.resolverSolicitudEvento(id, dto);
  }

  @Post()
  create(
    @Request() req: Request & { user: { id: string; role: UserRole } },
    @Body() createSolicitudeDto: CreateSolicitudeDto,
  ) {
    return this.solicitudesService.crearSolicitud(
      req.user.id,
      createSolicitudeDto,
    );
  }

  @Get('mias')
  misSolicitudes(@Request() req: Request & { user: { id: string } }) {
    return this.solicitudesService.misSolicitudes(req.user.id);
  }

  @Get()
  @Roles(UserRole.ADMIN, UserRole.SUPERADMIN)
  findAll() {
    return this.solicitudesService.findAll();
  }

  @Patch(':id/resolver')
  @Roles(UserRole.ADMIN, UserRole.SUPERADMIN)
  resolver(@Param('id') id: string, @Body() dto: ResolverSolicitudDto) {
    return this.solicitudesService.resolverSolicitud(id, dto);
  }
}
