// src/solicitudes/solicitudes.module.ts
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { SolicitudOrganizadorEntity } from './entities/solicitude.entity';
import { SolicitudEventoEntity } from './entities/solicitud-evento.entity';
import { UserEntity } from '../users/entities/user.entity';
import { EventoEntity } from '../eventos/entities/evento.entity';
import { SolicitudesService } from './solicitudes.service';
import { SolicitudesController } from './solicitudes.controller';
import { UsersModule } from '../users/users.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      SolicitudOrganizadorEntity,
      SolicitudEventoEntity,
      UserEntity,
      EventoEntity,
    ]),
    UsersModule,
  ],
  controllers: [SolicitudesController],
  providers: [SolicitudesService],
  exports: [SolicitudesService],
})
export class SolicitudesModule {}
