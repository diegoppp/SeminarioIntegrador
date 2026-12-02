import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { EventosService } from './eventos.service';
import { EVENTOS_REPOSITORY } from './repositories/eventos.repository';
import { EntryEntity } from '../entradas/entities/entry.entity';
import { TarifaEntradaEntity } from '../tarifas-entrada/entities/tarifa-entrada.entity';

describe('EventosService', () => {
  let service: EventosService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        EventosService,
        {
          provide: EVENTOS_REPOSITORY,
          useValue: {
            findAll: jest.fn(),
            findOne: jest.fn(),
            create: jest.fn(),
            update: jest.fn(),
            remove: jest.fn(),
          },
        },
        { provide: getRepositoryToken(EntryEntity), useValue: { count: jest.fn() } },
        { provide: getRepositoryToken(TarifaEntradaEntity), useValue: { find: jest.fn() } },
      ],
    }).compile();

    service = module.get<EventosService>(EventosService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
