import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { SolicitudesService } from './solicitudes.service';
import { SolicitudOrganizadorEntity } from './entities/solicitude.entity';
import { UserEntity } from '../users/entities/user.entity';
import { SolicitudEventoEntity } from './entities/solicitud-evento.entity';
import { EventoEntity } from '../eventos/entities/evento.entity';

describe('SolicitudesService', () => {
  let service: SolicitudesService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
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

    service = module.get<SolicitudesService>(SolicitudesService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
