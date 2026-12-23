import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from '../auth/auth.module';
import { EventosModule } from '../eventos/eventos.module';
import { FavoritoEntity } from './entities/favorito.entity';
import { FavoritosController } from './favoritos.controller';
import { FavoritosService } from './favoritos.service';
import { RecomendacionesService } from './recomendaciones.service';

@Module({
  imports: [
    AuthModule,
    EventosModule,
    TypeOrmModule.forFeature([FavoritoEntity]),
  ],
  controllers: [FavoritosController],
  providers: [FavoritosService, RecomendacionesService],
})
export class FavoritosModule {}
