import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { SolicitudesController } from './solicitudes.controller';
import { SolicitudesService } from './solicitudes.service';
import { SolicitudOrganizadorEntity } from './entities/solicitude.entity';
import { UserEntity } from '../users/entities/user.entity';
import { SolicitudEventoEntity } from './entities/solicitud-evento.entity';
import { EventoEntity } from '../eventos/entities/evento.entity';

describe('SolicitudesController', () => {
  let controller: SolicitudesController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [SolicitudesController],
      providers: [
        SolicitudesService,
        {
          provide: getRepositoryToken(SolicitudOrganizadorEntity),
          useValue: {},
        },
        { provide: getRepositoryToken(UserEntity), useValue: {} },
        { provide: getRepositoryToken(SolicitudEventoEntity), useValue: {} },
        { provide: getRepositoryToken(EventoEntity), useValue: {} },
      ],
    }).compile();

    controller = module.get<SolicitudesController>(SolicitudesController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
