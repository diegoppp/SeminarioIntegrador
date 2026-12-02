import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { TarifaEntradaEntity } from './entities/tarifa-entrada.entity';
import { EventoEntity } from '../eventos/entities/evento.entity';
import { SectorEntity } from '../sectores/entities/sector.entity';
import { TarifasEntradaController } from './tarifas-entrada.controller';
import { TarifasEntradaService } from './tarifas-entrada.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([TarifaEntradaEntity, EventoEntity, SectorEntity]),
  ],
  controllers: [TarifasEntradaController],
  providers: [TarifasEntradaService],
  exports: [TarifasEntradaService],
})
export class TarifasEntradaModule {}
