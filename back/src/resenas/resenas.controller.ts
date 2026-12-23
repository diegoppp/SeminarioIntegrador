import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import type { Request } from 'express';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { CreateResenaDto } from './dto/create-resena.dto';
import { ResenasService } from './resenas.service';

type UsuarioAutenticado = { user: { id: string } };

@Controller('resenas')
export class ResenasController {
  constructor(private readonly resenasService: ResenasService) {}

  @Get('mias')
  @UseGuards(JwtAuthGuard)
  listarMias(@Req() req: Request & UsuarioAutenticado) {
    return this.resenasService.listarMias(req.user.id);
  }

  @Get('organizador/:eventoId')
  listarDelOrganizador(@Param('eventoId', ParseIntPipe) eventoId: number) {
    return this.resenasService.listarDelOrganizador(eventoId);
  }

  @Post(':eventoId')
  @UseGuards(JwtAuthGuard)
  crear(
    @Req() req: Request & UsuarioAutenticado,
    @Param('eventoId', ParseIntPipe) eventoId: number,
    @Body() dto: CreateResenaDto,
  ) {
    return this.resenasService.crear(req.user.id, eventoId, dto);
  }
}
