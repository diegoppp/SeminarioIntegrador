import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  ParseUUIDPipe,
  Post,
  Req,
  Res,
  UseGuards,
} from '@nestjs/common';
import type { Request, Response } from 'express';

import { CheckoutService } from './checkout.service';
import { CreateCheckoutDto } from './dto/create-checkout.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { UserRole } from '../users/enums/rol.enum';

type UsuarioAutenticado = { user: { id: string; role: UserRole } };

@Controller('venta')
@UseGuards(JwtAuthGuard, RolesGuard)
export class VentaController {
  constructor(private readonly checkoutService: CheckoutService) {}

  /** Crea la venta y reserva las entradas por 30 minutos. */
  @Post()
  crearReserva(
    @Req() req: Request & UsuarioAutenticado,
    @Body() dto: CreateCheckoutDto,
  ) {
    return this.checkoutService.crearReserva(req.user.id, dto);
  }

  @Post('expirar')
  expirar() {
    return this.checkoutService.expirarReservasVencidas();
  }

  @Get('mias')
  misVentas(@Req() req: Request & UsuarioAutenticado) {
    return this.checkoutService.misVentas(req.user.id);
  }

  @Get()
  @Roles(UserRole.ADMIN, UserRole.SUPERADMIN)
  findAll() {
    return this.checkoutService.findAll();
  }

  @Get(':id/entradas/:entradaId/qr')
  async descargarQr(
    @Param('id', ParseUUIDPipe) id: string,
    @Param('entradaId', ParseIntPipe) entradaId: number,
    @Req() req: Request & UsuarioAutenticado,
    @Res() res: Response,
  ) {
    const png = await this.checkoutService.obtenerQrEntrada(
      id,
      entradaId,
      req.user.id,
      req.user.role,
    );
    res.setHeader('Content-Type', 'image/png');
    res.setHeader(
      'Content-Disposition',
      `attachment; filename="entrada-${entradaId}.png"`,
    );
    res.send(png);
  }

  @Get(':id')
  findOne(
    @Param('id', ParseUUIDPipe) id: string,
    @Req() req: Request & UsuarioAutenticado,
  ) {
    return this.checkoutService.obtenerVenta(id, req.user.id, req.user.role);
  }
}
