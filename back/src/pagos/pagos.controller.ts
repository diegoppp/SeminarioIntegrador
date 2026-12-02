import {
  Controller,
  Param,
  ParseUUIDPipe,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import type { Request } from 'express';

import { CheckoutService } from '../venta/checkout.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { UserRole } from '../users/enums/rol.enum';

type UsuarioAutenticado = { user: { id: string; role: UserRole } };

@Controller('pagos')
@UseGuards(JwtAuthGuard, RolesGuard)
export class PagosController {
  constructor(private readonly checkoutService: CheckoutService) {}

  /** Crea una order de Checkout Pro y devuelve la URL de Mercado Pago. */
  @Post('mercadopago/iniciar/:ventaId')
  iniciarPago(
    @Param('ventaId', ParseUUIDPipe) ventaId: string,
    @Req() req: Request & UsuarioAutenticado,
  ) {
    return this.checkoutService.iniciarPago(
      ventaId,
      req.user.id,
      req.user.role,
    );
  }

  /**
   * Fallback manual: consulta la order en Mercado Pago si el webhook no llegó.
   * El webhook sigue siendo la fuente principal de confirmación.
   */
  @Post('mercadopago/sincronizar/:ventaId')
  sincronizar(
    @Param('ventaId', ParseUUIDPipe) ventaId: string,
    @Req() req: Request & UsuarioAutenticado,
  ) {
    return this.checkoutService.sincronizarPago(
      ventaId,
      req.user.id,
      req.user.role,
    );
  }
}
