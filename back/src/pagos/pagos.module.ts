import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { Cobro } from './entities/cobro.entity';
import { MedioDePago } from './entities/medio-de-pago.entity';

import { PagosController } from './pagos.controller';
import { MercadoPagoWebhookController } from './mercado-pago-webhook.controller';
import { AuthModule } from '../auth/auth.module';
import { VentasModule } from '../venta/venta.module';
import { MercadoPagoModule } from '../mercadopago/mercado-pago.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Cobro, MedioDePago]),
    AuthModule,
    VentasModule,
    MercadoPagoModule,
  ],
  controllers: [PagosController, MercadoPagoWebhookController],
})
export class PagosModule {}
