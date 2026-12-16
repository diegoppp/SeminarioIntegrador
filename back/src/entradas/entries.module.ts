import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from '../auth/auth.module';
import { DetalleVenta } from '../venta/entities/detalle-venta.entity';
import { Venta } from '../venta/entities/venta.entity';
import { CambioEstadoEntradaEntity } from './entities/cambio-estado-entrada.entity';
import { EntryEntity } from './entities/entry.entity';
import { EventoEntity } from '../eventos/entities/evento.entity';
import { EntriesService } from './entries.service';
import { EntriesController } from './entries.controller';

@Module({
  imports: [
    AuthModule,
    TypeOrmModule.forFeature([
      EntryEntity,
      EventoEntity,
      CambioEstadoEntradaEntity,
      DetalleVenta,
      Venta,
    ]),
  ],
  controllers: [EntriesController],
  providers: [EntriesService],
})
export class EntriesModule {}

export { EntriesModule as EntradasModule };
