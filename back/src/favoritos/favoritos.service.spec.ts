import { NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { EventosService } from '../eventos/eventos.service';
import { FavoritoEntity } from './entities/favorito.entity';
import { FavoritosService } from './favoritos.service';

describe('FavoritosService', () => {
  let service: FavoritosService;
  const favoritoRepo = { find: jest.fn(), createQueryBuilder: jest.fn() };
  const eventosService = { findAll: jest.fn(), findOne: jest.fn() };

  beforeEach(async () => {
    jest.resetAllMocks();
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        FavoritosService,
        { provide: getRepositoryToken(FavoritoEntity), useValue: favoritoRepo },
        { provide: EventosService, useValue: eventosService },
      ],
    }).compile();
    service = module.get(FavoritosService);
  });

  it('respeta el orden de guardado y saltea los eventos que ya no se ven', async () => {
    favoritoRepo.find.mockResolvedValue([
      { eventoId: 3 },
      { eventoId: 9 }, // cancelado: findAll no lo devuelve
      { eventoId: 1 },
    ]);
    eventosService.findAll.mockResolvedValue([{ id: 1 }, { id: 2 }, { id: 3 }]);

    await expect(service.listar('usuario')).resolves.toEqual([
      { id: 3 },
      { id: 1 },
    ]);
  });

  it('no guarda un evento que no existe', async () => {
    eventosService.findOne.mockResolvedValue(null);

    await expect(service.agregar('usuario', 99)).rejects.toThrow(
      NotFoundException,
    );
    expect(favoritoRepo.createQueryBuilder).not.toHaveBeenCalled();
  });
});
