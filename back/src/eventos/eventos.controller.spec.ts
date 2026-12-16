import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { EventosController } from './eventos.controller';
import { EventosService } from './eventos.service';
import { EVENTOS_REPOSITORY } from './repositories/eventos.repository';
import { EntryEntity } from '../entradas/entities/entry.entity';
import { TarifaEntradaEntity } from '../tarifas-entrada/entities/tarifa-entrada.entity';
import { DetalleVenta } from '../venta/entities/detalle-venta.entity';

describe('EventosController', () => {
  let controller: EventosController;

  const eventosRepositoryMock = {
    findAll: jest.fn(),
    findOne: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
    remove: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [EventosController],
      providers: [
        EventosService,
        { provide: EVENTOS_REPOSITORY, useValue: eventosRepositoryMock },
        {
          provide: getRepositoryToken(EntryEntity),
          useValue: { count: jest.fn() },
        },
        {
          provide: getRepositoryToken(TarifaEntradaEntity),
          useValue: { find: jest.fn() },
        },
        {
          provide: getRepositoryToken(DetalleVenta),
          useValue: { createQueryBuilder: jest.fn() },
        },
      ],
    }).compile();

    controller = module.get<EventosController>(EventosController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
