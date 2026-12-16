import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
  Req,
} from '@nestjs/common';
import type { Request } from 'express';
import { EntriesService } from './entries.service';
import { CreateEntryDto } from './dto/create-entry.dto';
import { UpdateEntryDto } from './dto/update-entry.dto';
import { ValidarEntradaDto } from './dto/validar-entrada.dto';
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

@Controller('entries')
export class EntriesController {
  constructor(private readonly entriesService: EntriesService) {}

  @Post('validar')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(...ROLES_ORGANIZADOR)
  validar(
    @Body() dto: ValidarEntradaDto,
    @Req() req: Request & UsuarioAutenticado,
  ) {
    return this.entriesService.validarEntrada(dto, req.user.id, req.user.role);
  }

  @Post()
  create(@Body() createEntryDto: CreateEntryDto) {
    return this.entriesService.create(createEntryDto);
  }

  @Get()
  findAll() {
    return this.entriesService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.entriesService.findOne(+id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() updateEntryDto: UpdateEntryDto) {
    return this.entriesService.update(+id, updateEntryDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.entriesService.remove(+id);
  }
}

export { EntriesController as EntradasController };
