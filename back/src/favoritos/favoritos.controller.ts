import {
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import type { Request } from 'express';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { FavoritosService } from './favoritos.service';
import { RecomendacionesService } from './recomendaciones.service';

type UsuarioAutenticado = { user: { id: string } };

// El usuario sale siempre del token, nunca de la URL ni del body. Así nadie
// puede ver ni cambiar los favoritos de otra persona.
@Controller('favoritos')
@UseGuards(JwtAuthGuard)
export class FavoritosController {
  constructor(
    private readonly favoritosService: FavoritosService,
    private readonly recomendacionesService: RecomendacionesService,
  ) {}

  @Get()
  listar(@Req() req: Request & UsuarioAutenticado) {
    return this.favoritosService.listar(req.user.id);
  }

  @Get('recomendaciones')
  recomendar(@Req() req: Request & UsuarioAutenticado) {
    return this.recomendacionesService.recomendar(req.user.id);
  }

  @Post(':eventoId')
  agregar(
    @Req() req: Request & UsuarioAutenticado,
    @Param('eventoId', ParseIntPipe) eventoId: number,
  ) {
    return this.favoritosService.agregar(req.user.id, eventoId);
  }

  @Delete(':eventoId')
  quitar(
    @Req() req: Request & UsuarioAutenticado,
    @Param('eventoId', ParseIntPipe) eventoId: number,
  ) {
    return this.favoritosService.quitar(req.user.id, eventoId);
  }
}
