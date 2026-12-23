import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from '../auth/auth.module';
import { EventoEntity } from '../eventos/entities/evento.entity';
import { DetalleVenta } from '../venta/entities/detalle-venta.entity';
import { ResenaEntity } from './entities/resena.entity';
import { ResenasController } from './resenas.controller';
import { ResenasService } from './resenas.service';

@Module({
  imports: [
    AuthModule,
    TypeOrmModule.forFeature([ResenaEntity, EventoEntity, DetalleVenta]),
  ],
  controllers: [ResenasController],
  providers: [ResenasService],
})
export class ResenasModule {}
