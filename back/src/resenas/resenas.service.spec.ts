import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  NotFoundException,
} from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { EventoEntity } from '../eventos/entities/evento.entity';
import { DetalleVenta } from '../venta/entities/detalle-venta.entity';
import { ResenaEntity } from './entities/resena.entity';
import { ResenasService } from './resenas.service';

const AHORA = new Date('2026-05-10T23:00:00Z');
const HORA_ARGENTINA = new Date('2026-05-10T20:00:00Z');
const dto = { puntuacion: 4, comentario: 'Muy bueno' };

const crearEvento = (cambios: object = {}) => ({
  id: 1,
  nombre: 'Recital',
  organizadorId: 'organizador',
  estadoEvento: 'ACTIVO',
  fechaHoraInicio: new Date('2026-05-10T17:00:00Z'),
  fechaHoraFin: new Date('2026-05-10T19:00:00Z'),
  ...cambios,
});

describe('ResenasService', () => {
  let service: ResenasService;
  const resenaRepo = { find: jest.fn(), insert: jest.fn() };
  const eventoRepo = { findOneBy: jest.fn() };
  const detalleVentaRepo = { find: jest.fn(), exists: jest.fn() };

  beforeEach(async () => {
    jest.resetAllMocks();
    jest.useFakeTimers({ now: AHORA, doNotFake: ['nextTick', 'setImmediate'] });
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ResenasService,
        { provide: getRepositoryToken(ResenaEntity), useValue: resenaRepo },
        { provide: getRepositoryToken(EventoEntity), useValue: eventoRepo },
        {
          provide: getRepositoryToken(DetalleVenta),
          useValue: detalleVentaRepo,
        },
      ],
    }).compile();
    service = module.get(ResenasService);
    eventoRepo.findOneBy.mockResolvedValue(crearEvento());
    detalleVentaRepo.exists.mockResolvedValue(true);
  });

  afterEach(() => jest.useRealTimers());

  it('guarda la reseña de quien compró un evento que ya terminó', async () => {
    await expect(service.crear('usuario', 1, dto)).resolves.toEqual({
      eventoId: 1,
      ...dto,
    });
    expect(resenaRepo.insert).toHaveBeenCalledWith({
      usuarioId: 'usuario',
      eventoId: 1,
      ...dto,
    });
  });

  it('rechaza un evento que no existe', async () => {
    eventoRepo.findOneBy.mockResolvedValue(null);

    await expect(service.crear('usuario', 1, dto)).rejects.toThrow(
      NotFoundException,
    );
  });

  it('rechaza a quien no compró una entrada', async () => {
    detalleVentaRepo.exists.mockResolvedValue(false);

    await expect(service.crear('usuario', 1, dto)).rejects.toThrow(
      ForbiddenException,
    );
    expect(resenaRepo.insert).not.toHaveBeenCalled();
  });

  it('usa la hora argentina para saber si el evento terminó', async () => {
    eventoRepo.findOneBy.mockResolvedValue(
      crearEvento({ fechaHoraFin: new Date(HORA_ARGENTINA.getTime() + 1) }),
    );
    await expect(service.crear('usuario', 1, dto)).rejects.toThrow(
      BadRequestException,
    );

    eventoRepo.findOneBy.mockResolvedValue(
      crearEvento({ fechaHoraFin: new Date(HORA_ARGENTINA.getTime() - 1) }),
    );
    await expect(service.crear('usuario', 1, dto)).resolves.toBeDefined();
  });

  it('rechaza un evento cancelado', async () => {
    eventoRepo.findOneBy.mockResolvedValue(
      crearEvento({ estadoEvento: 'CANCELADO' }),
    );

    await expect(service.crear('usuario', 1, dto)).rejects.toThrow(
      BadRequestException,
    );
  });

  it('rechaza una segunda reseña del mismo usuario', async () => {
    resenaRepo.insert.mockRejectedValue({ code: '23505' });

    await expect(service.crear('usuario', 1, dto)).rejects.toThrow(
      ConflictException,
    );
  });

  it('muestra una sola vez cada evento, con su promedio y mi reseña', async () => {
    const evento = crearEvento();
    detalleVentaRepo.find.mockResolvedValue([{ evento }, { evento }]);
    resenaRepo.find.mockResolvedValue([
      { eventoId: 1, usuarioId: 'usuario', ...dto },
      { eventoId: 1, usuarioId: 'otro', puntuacion: 5, comentario: 'Genial' },
      { eventoId: 1, usuarioId: 'otra', puntuacion: 5, comentario: 'Lindo' },
    ]);

    await expect(service.listarMias('usuario')).resolves.toEqual([
      {
        eventoId: 1,
        nombre: 'Recital',
        fechaHoraInicio: evento.fechaHoraInicio,
        cantidad: 3,
        promedio: 4.7,
        miResena: dto,
      },
    ]);
  });

  it('muestra las reseñas del organizador sin el apellido completo', async () => {
    resenaRepo.find.mockResolvedValue([
      {
        eventoId: 1,
        usuarioId: 'usuario',
        usuario: { nombre: 'Ana', apellido: 'Pérez', email: 'privado' },
        evento: crearEvento(),
        creadoEn: AHORA,
        ...dto,
      },
    ]);

    await expect(service.listarDelOrganizador(1)).resolves.toEqual({
      cantidad: 1,
      promedio: 4,
      resenas: [
        {
          id: '1-usuario',
          autor: 'Ana P.',
          evento: 'Recital',
          creadoEn: AHORA,
          ...dto,
        },
      ],
    });
  });
});
