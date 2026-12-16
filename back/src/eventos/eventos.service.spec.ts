import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { EventosService } from './eventos.service';
import { EVENTOS_REPOSITORY } from './repositories/eventos.repository';
import { EntryEntity } from '../entradas/entities/entry.entity';
import { TarifaEntradaEntity } from '../tarifas-entrada/entities/tarifa-entrada.entity';
import { EventoEntity } from './entities/evento.entity';
import { EstadoEvento } from './enums/estado-evento.enum';
import { DetalleVenta } from '../venta/entities/detalle-venta.entity';

describe('EventosService', () => {
  let service: EventosService;
  let findAll: jest.Mock;
  let findByOrganizer: jest.Mock;
  let ventasQueryBuilder: {
    innerJoin: jest.Mock;
    select: jest.Mock;
    addSelect: jest.Mock;
    where: jest.Mock;
    andWhere: jest.Mock;
    groupBy: jest.Mock;
    getRawMany: jest.Mock;
  };
  let entradasUsadasQueryBuilder: {
    innerJoin: jest.Mock;
    select: jest.Mock;
    addSelect: jest.Mock;
    where: jest.Mock;
    andWhere: jest.Mock;
    groupBy: jest.Mock;
    getRawMany: jest.Mock;
  };

  beforeEach(async () => {
    findAll = jest.fn();
    findByOrganizer = jest.fn();
    ventasQueryBuilder = {
      innerJoin: jest.fn().mockReturnThis(),
      select: jest.fn().mockReturnThis(),
      addSelect: jest.fn().mockReturnThis(),
      where: jest.fn().mockReturnThis(),
      andWhere: jest.fn().mockReturnThis(),
      groupBy: jest.fn().mockReturnThis(),
      getRawMany: jest.fn(),
    };
    entradasUsadasQueryBuilder = {
      innerJoin: jest.fn().mockReturnThis(),
      select: jest.fn().mockReturnThis(),
      addSelect: jest.fn().mockReturnThis(),
      where: jest.fn().mockReturnThis(),
      andWhere: jest.fn().mockReturnThis(),
      groupBy: jest.fn().mockReturnThis(),
      getRawMany: jest.fn().mockResolvedValue([]),
    };
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        EventosService,
        {
          provide: EVENTOS_REPOSITORY,
          useValue: {
            findAll,
            findByOrganizer,
            findOne: jest.fn(),
            create: jest.fn(),
            update: jest.fn(),
            remove: jest.fn(),
          },
        },
        {
          provide: getRepositoryToken(EntryEntity),
          useValue: {
            count: jest.fn(),
            createQueryBuilder: jest.fn(() => entradasUsadasQueryBuilder),
          },
        },
        {
          provide: getRepositoryToken(TarifaEntradaEntity),
          useValue: { find: jest.fn() },
        },
        {
          provide: getRepositoryToken(DetalleVenta),
          useValue: {
            createQueryBuilder: jest.fn(() => ventasQueryBuilder),
          },
        },
      ],
    }).compile();

    service = module.get<EventosService>(EventosService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('does not include cancelled or finished events in the public list', async () => {
    const eventos = [
      Object.assign(new EventoEntity(), {
        id: 1,
        estadoEvento: EstadoEvento.ACTIVO,
        tarifasEntrada: [],
      }),
      Object.assign(new EventoEntity(), {
        id: 2,
        estadoEvento: EstadoEvento.CANCELADO,
        tarifasEntrada: [],
      }),
      Object.assign(new EventoEntity(), {
        id: 3,
        estadoEvento: EstadoEvento.FINALIZADO,
        tarifasEntrada: [],
      }),
    ];
    findAll.mockResolvedValue(eventos);

    const resultado = await service.findAll();

    expect(resultado.map((evento) => evento.id)).toEqual([1]);
  });

  it('calculates paid sales only for the organizer events', async () => {
    findByOrganizer.mockResolvedValue([
      Object.assign(new EventoEntity(), {
        id: 1,
        nombre: 'Festival',
        estadoEvento: EstadoEvento.ACTIVO,
        fechaHoraInicio: new Date('2026-12-20T20:00:00Z'),
      }),
      Object.assign(new EventoEntity(), {
        id: 2,
        nombre: 'Teatro',
        estadoEvento: EstadoEvento.ACTIVO,
        fechaHoraInicio: new Date('2026-12-21T20:00:00Z'),
      }),
    ]);
    ventasQueryBuilder.getRawMany.mockResolvedValue([
      { eventoId: 1, entradasVendidas: '5', ingresosBrutos: '25000.00' },
    ]);
    entradasUsadasQueryBuilder.getRawMany.mockResolvedValue([
      { eventoId: 1, entradasUsadas: '3' },
    ]);

    await expect(
      service.calcularMetricas('organizador-id'),
    ).resolves.toMatchObject({
      totalEventos: 2,
      entradasVendidas: 5,
      entradasUsadas: 3,
      ingresosBrutos: 25000,
      eventos: [
        {
          eventoId: 1,
          entradasVendidas: 5,
          entradasUsadas: 3,
          ingresosBrutos: 25000,
        },
        {
          eventoId: 2,
          entradasVendidas: 0,
          entradasUsadas: 0,
          ingresosBrutos: 0,
        },
      ],
    });
    expect(entradasUsadasQueryBuilder.andWhere).toHaveBeenCalledWith(
      'entrada.estado = :estado',
      { estado: 'USADA' },
    );
    expect(entradasUsadasQueryBuilder.andWhere).toHaveBeenCalledWith(
      'venta.estado = :estadoVenta',
      { estadoVenta: 'PAGADA' },
    );
    expect(ventasQueryBuilder.andWhere).toHaveBeenCalledWith(
      'venta.estado = :estado',
      { estado: 'PAGADA' },
    );
  });
});
