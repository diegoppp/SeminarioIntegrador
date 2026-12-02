import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { Venta } from './entities/venta.entity';
import { DetalleVenta } from './entities/detalle-venta.entity';
import { VentaService } from './venta.service';
import { VentaController } from './venta.controller';
import { CheckoutService } from './checkout.service';
import { NOTIFICADOR_PAGO } from './notificador-pago';
import { NotificadorPagoMailService } from './notificador-pago.service';
import { QrService } from './qr.service';
import { VENTAS_REPOSITORY } from './repositories/venta.repository';
import { TypeOrmVentasRepository } from './repositories/TypeOrmVentasRepository';

import { AuthModule } from '../auth/auth.module';
import { UsersModule } from '../users/users.module';
import { EventoEntity } from '../eventos/entities/evento.entity';
import { SectorEntity } from '../sectores/entities/sector.entity';
import { TarifaEntradaEntity } from '../tarifas-entrada/entities/tarifa-entrada.entity';
import { EntryEntity } from '../entradas/entities/entry.entity';
import { CambioEstadoEntradaEntity } from '../entradas/entities/cambio-estado-entrada.entity';
import { Cobro } from '../pagos/entities/cobro.entity';
import { MercadoPagoModule } from '../mercadopago/mercado-pago.module';

@Module({
  imports: [
    AuthModule,
    MercadoPagoModule,
    TypeOrmModule.forFeature([
      Venta,
      DetalleVenta,
      EventoEntity,
      SectorEntity,
      TarifaEntradaEntity,
      EntryEntity,
      CambioEstadoEntradaEntity,
      Cobro,
    ]),
    UsersModule,
  ],
  controllers: [VentaController],
  providers: [
    VentaService,
    CheckoutService,
    { provide: VENTAS_REPOSITORY, useClass: TypeOrmVentasRepository },
    QrService,
    NotificadorPagoMailService,
    { provide: NOTIFICADOR_PAGO, useExisting: NotificadorPagoMailService },
  ],
  exports: [
    VentaService,
    CheckoutService,
    VENTAS_REPOSITORY,
    NOTIFICADOR_PAGO,
    QrService,
  ],
})
export class VentasModule {}
