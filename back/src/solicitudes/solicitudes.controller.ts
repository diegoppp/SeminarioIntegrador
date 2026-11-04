import {
  Controller,
  Post,
  Patch,
  Param,
  Body,
  Request,
  UseGuards,
} from '@nestjs/common';
import { SolicitudesService } from './solicitudes.service';
import { CreateSolicitudeDto } from './dto/create-solicitude.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { UserRole } from '../users/enums/rol.enum';

@Controller('solicitudes')
export class SolicitudesController {
  constructor(private readonly solicitudesService: SolicitudesService) {}

  @UseGuards(JwtAuthGuard)
  @Post()
  create(
    @Request() req: Request & { user: { id: string; role: UserRole } },
    @Body() createSolicitudeDto: CreateSolicitudeDto,
  ) {
    return this.solicitudesService.crearSolicitud(
      req.user.id,
      createSolicitudeDto.motivo,
    );
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.SUPERADMIN)
  @Patch(':id/aprobar')
  aprobar(@Param('id') id: string) {
    return this.solicitudesService.aprobarSolicitud(id);
  }
}
