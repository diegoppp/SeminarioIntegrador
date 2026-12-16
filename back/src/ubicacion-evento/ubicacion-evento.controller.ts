import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
} from '@nestjs/common';
import { UbicacionEventoService } from './ubicacion-evento.service';
import { CreateUbicacionEventoDto } from './dto/create-ubicacion-evento.dto';
import { UpdateUbicacionEventoDto } from './dto/update-ubicacion-evento.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { UserRole } from '../users/enums/rol.enum';

const ROLES_ORGANIZADOR = [
  UserRole.ORGANIZADOR,
  UserRole.PRODUCTOR,
  UserRole.ADMIN,
  UserRole.SUPERADMIN,
] as const;

@Controller('ubicacion-evento')
export class UbicacionEventoController {
  constructor(
    private readonly ubicacionEventoService: UbicacionEventoService,
  ) {}

  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(...ROLES_ORGANIZADOR)
  create(@Body() createUbicacionEventoDto: CreateUbicacionEventoDto) {
    return this.ubicacionEventoService.create(createUbicacionEventoDto);
  }

  @Get()
  findAll() {
    return this.ubicacionEventoService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.ubicacionEventoService.findOne(+id);
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(...ROLES_ORGANIZADOR)
  update(
    @Param('id') id: string,
    @Body() updateUbicacionEventoDto: UpdateUbicacionEventoDto,
  ) {
    return this.ubicacionEventoService.update(+id, updateUbicacionEventoDto);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(...ROLES_ORGANIZADOR)
  remove(@Param('id') id: string) {
    return this.ubicacionEventoService.remove(+id);
  }
}
