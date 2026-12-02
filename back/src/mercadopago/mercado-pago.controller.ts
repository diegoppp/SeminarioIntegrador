import { Controller, Get, UseGuards } from '@nestjs/common';

import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { UserRole } from '../users/enums/rol.enum';
import { MercadoPagoService } from './mercado-pago.service';

const ROLES_ORGANIZADOR = [
  UserRole.ORGANIZADOR,
  UserRole.PRODUCTOR,
  UserRole.ADMIN,
  UserRole.SUPERADMIN,
] as const;

@Controller('mercadopago')
export class MercadoPagoController {
  constructor(private readonly mercadoPagoService: MercadoPagoService) {}

  /** Informa si la cuenta única de la demo está configurada. */
  @Get('estado')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(...ROLES_ORGANIZADOR)
  estado() {
    return this.mercadoPagoService.estado();
  }
}
