import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { EventosService } from './eventos.service';
import { EventosController } from './eventos.controller';
import { EventoEntity } from './entities/evento.entity';
import { EVENTOS_REPOSITORY } from './repositories/eventos.repository';
import { TypeOrmEventosRepository } from './repositories/TypeOrmEventosRepository';
import { TipoEventoEntity } from '../tipo-evento/tipo-evento.entity';
import { UbicacionEventoEntity } from '../ubicacion-evento/entities/ubicacion-evento.entity';

// Entidades de relaciones
import { EntryEntity } from '../entradas/entities/entry.entity';
import { TarifaEntradaEntity } from '../tarifas-entrada/entities/tarifa-entrada.entity';
import { CambioEstadoEventoEntity } from './entities/cambio-estado-evento.entity';
import { SectorEntity } from '../sectores/entities/sector.entity';
import { CambioEstadoEntradaEntity } from '../entradas/entities/cambio-estado-entrada.entity';
import { AuthModule } from '../auth/auth.module';
import { TipoEventoSeedRunner } from '../tipo-evento/tipo-evento.seed';
import { DetalleVenta } from '../venta/entities/detalle-venta.entity';
import { Venta } from '../venta/entities/venta.entity';

@Module({
  controllers: [EventosController],
  imports: [
    AuthModule,
    TypeOrmModule.forFeature([
      EventoEntity,
      TipoEventoEntity,
      UbicacionEventoEntity,
      EntryEntity,
      TarifaEntradaEntity,
      CambioEstadoEventoEntity,
      SectorEntity,
      CambioEstadoEntradaEntity,
      DetalleVenta,
      Venta,
    ]),
  ],
  providers: [
    EventosService,
    TipoEventoSeedRunner,
    { provide: EVENTOS_REPOSITORY, useClass: TypeOrmEventosRepository },
  ],
  exports: [EventosService, EVENTOS_REPOSITORY],
})
export class EventosModule {}
