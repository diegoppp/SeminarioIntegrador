import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { EventosService } from '../eventos/eventos.service';
import { FavoritoEntity } from './entities/favorito.entity';
import { RecomendacionesService } from './recomendaciones.service';

const UN_DIA = 24 * 60 * 60 * 1000;

const crearEvento = (
  id: number,
  tipo: string,
  lugar: string,
  precio: number,
  cambios: object = {},
) => ({
  id,
  tipoEventoNombre: tipo,
  estadoEvento: 'ACTIVO',
  fechaHoraInicio: new Date(Date.now() + id * UN_DIA),
  ubicacionEvento: { nombre: lugar },
  tarifasEntrada: [{ monto: precio }],
  ...cambios,
});

describe('RecomendacionesService', () => {
  let service: RecomendacionesService;
  const getRawMany = jest.fn();
  const consulta = {
    select: jest.fn().mockReturnThis(),
    addSelect: jest.fn().mockReturnThis(),
    groupBy: jest.fn().mockReturnThis(),
    getRawMany,
  };
  const favoritoRepo = { find: jest.fn(), createQueryBuilder: () => consulta };
  const eventosService = { findAll: jest.fn() };

  const guardar = (...eventos: { id: number }[]) =>
    favoritoRepo.find.mockResolvedValue(
      eventos.map((evento) => ({ eventoId: evento.id, evento })),
    );
  const recomendar = async () => {
    const { motivo, eventos } = await service.recomendar('usuario');
    return { motivo, puntos: eventos.map((e) => [e.id, e.puntos]) };
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        RecomendacionesService,
        { provide: getRepositoryToken(FavoritoEntity), useValue: favoritoRepo },
        { provide: EventosService, useValue: eventosService },
      ],
    }).compile();
    service = module.get(RecomendacionesService);
    getRawMany.mockResolvedValue([]);
  });

  it('con dos conciertos y una obra guardados, muestra primero conciertos', async () => {
    const favoritos = [
      crearEvento(1, 'Concierto', 'Estadio', 10000),
      crearEvento(2, 'Concierto', 'Club', 10000),
      crearEvento(3, 'Teatro', 'Sala', 50000),
    ];
    guardar(...favoritos);
    eventosService.findAll.mockResolvedValue([
      ...favoritos,
      crearEvento(4, 'Teatro', 'Otro', 99000),
      crearEvento(5, 'Concierto', 'Otro', 99000),
      crearEvento(6, 'Deportivo', 'Otro', 99000), // no se parece a nada
    ]);

    await expect(recomendar()).resolves.toEqual({
      motivo: 'favoritos',
      puntos: [
        [5, 6],
        [4, 3],
      ],
    });
  });

  it('suma tipo, lugar y precio parecido', async () => {
    guardar(crearEvento(1, 'Concierto', 'Estadio', 10000));
    eventosService.findAll.mockResolvedValue([
      crearEvento(2, 'Teatro', 'Otro', 12500), // justo 25 % más caro
      crearEvento(3, 'Teatro', ' estadio ', 12501),
      crearEvento(4, 'Concierto', 'Estadio', 10000),
    ]);

    await expect(recomendar()).resolves.toEqual({
      motivo: 'favoritos',
      puntos: [
        [4, 6],
        [3, 2],
        [2, 1],
      ],
    });
  });

  it('no recomienda eventos pasados ni inactivos', async () => {
    guardar(crearEvento(1, 'Concierto', 'Estadio', 10000));
    eventosService.findAll.mockResolvedValue([
      crearEvento(2, 'Concierto', 'Estadio', 10000, {
        fechaHoraInicio: new Date(Date.now() - UN_DIA),
      }),
      crearEvento(3, 'Concierto', 'Estadio', 10000, {
        estadoEvento: 'INACTIVO',
      }),
    ]);

    await expect(recomendar()).resolves.toEqual({
      motivo: 'populares',
      puntos: [],
    });
  });

  it('sin favoritos, muestra los tres más guardados por todos', async () => {
    guardar();
    eventosService.findAll.mockResolvedValue(
      [1, 2, 3, 4, 5].map((id) => crearEvento(id, 'Fiesta', 'Club', 5000)),
    );
    getRawMany.mockResolvedValue([
      { eventoId: 2, cantidad: '1' },
      { eventoId: 3, cantidad: '1' },
      { eventoId: 4, cantidad: '10' },
      { eventoId: 5, cantidad: '2' },
    ]);

    await expect(recomendar()).resolves.toEqual({
      motivo: 'populares',
      puntos: [
        [4, 10],
        [5, 2],
        [2, 1],
      ],
    });
  });
});
