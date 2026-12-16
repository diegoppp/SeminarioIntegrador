import { Test, TestingModule } from '@nestjs/testing';
import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
} from '@nestjs/common';
import { EntriesService } from './entries.service';
import { ValidarEntradaDto } from './dto/validar-entrada.dto';
import { EntryEntity } from './entities/entry.entity';
import { EventoEntity } from '../eventos/entities/evento.entity';
import { CambioEstadoEntradaEntity } from './entities/cambio-estado-entrada.entity';
import { EstadoEntrada } from './enums/estado-entrada.enum';
import { EstadoEvento } from '../eventos/enums/estado-evento.enum';
import { DetalleVenta } from '../venta/entities/detalle-venta.entity';
import { EstadoVenta } from '../venta/enums/estado-venta.enum';
import { UserRole } from '../users/enums/rol.enum';

describe('EntriesService', () => {
  let service: EntriesService;

  const evento = {
    id: 12,
    nombre: 'Festival',
    organizadorId: 'organizador-1',
    estadoEvento: EstadoEvento.ACTIVO,
  };
  const entrada = {
    id: 34,
    eventoId: evento.id,
    detalleVentaId: 'detalle-1',
    estado: EstadoEntrada.VENDIDA,
  };
  const cambioVigente = { fechaHoraFin: null as Date | null };
  const repositories = new Map<unknown, object>();

  const queryBuilder = {
    setLock: jest.fn().mockReturnThis(),
    where: jest.fn().mockReturnThis(),
    getOne: jest.fn(),
  };
  const eventoRepository = { findOneBy: jest.fn() };
  const entradaRepository = {
    createQueryBuilder: jest.fn().mockReturnValue(queryBuilder),
    save: jest.fn(),
  };
  const cambiosRepository = {
    find: jest.fn(),
    save: jest.fn(),
    create: jest.fn((cambio: Partial<CambioEstadoEntradaEntity>) => cambio),
  };
  const detalleRepository = { findOne: jest.fn() };
  const managerMock = {
    getRepository: jest.fn((entity: unknown) => repositories.get(entity)),
  };
  const dataSourceMock = {
    transaction: jest.fn(
      (callback: (manager: typeof managerMock) => Promise<unknown>) =>
        callback(managerMock),
    ),
  };

  beforeEach(async () => {
    jest.clearAllMocks();
    entrada.estado = EstadoEntrada.VENDIDA;
    cambioVigente.fechaHoraFin = null;
    eventoRepository.findOneBy.mockResolvedValue(evento);
    queryBuilder.getOne.mockResolvedValue(entrada);
    entradaRepository.save.mockResolvedValue(entrada);
    cambiosRepository.find.mockResolvedValue([cambioVigente]);
    cambiosRepository.save.mockResolvedValue(cambioVigente);
    detalleRepository.findOne.mockResolvedValue({
      venta: { estado: EstadoVenta.PAGADA },
    });

    repositories.set(EventoEntity, eventoRepository);
    repositories.set(EntryEntity, entradaRepository);
    repositories.set(CambioEstadoEntradaEntity, cambiosRepository);
    repositories.set(DetalleVenta, detalleRepository);

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        EntriesService,
        { provide: 'DataSource', useValue: dataSourceMock },
      ],
    }).compile();

    service = module.get<EntriesService>(EntriesService);
  });

  it('marks a paid ticket as used and closes its current state', async () => {
    const dto: ValidarEntradaDto = {
      codigoQR: 'qr-code',
      eventoId: evento.id,
    };

    const result = await service.validarEntrada(
      dto,
      evento.organizadorId,
      UserRole.ORGANIZADOR,
    );

    expect(result.validada).toBe(true);
    expect(entrada.estado).toBe(EstadoEntrada.USADA);
    expect(cambioVigente.fechaHoraFin).toBeInstanceOf(Date);
    expect(queryBuilder.setLock).toHaveBeenCalledWith('pessimistic_write');
    expect(cambiosRepository.create).toHaveBeenCalledWith(
      expect.objectContaining({ estado: EstadoEntrada.USADA }),
    );
  });

  it('rejects tickets that have already been used', async () => {
    entrada.estado = EstadoEntrada.USADA;

    await expect(
      service.validarEntrada(
        { codigoQR: 'qr-code', eventoId: evento.id },
        evento.organizadorId,
        UserRole.ORGANIZADOR,
      ),
    ).rejects.toBeInstanceOf(ConflictException);

    expect(entradaRepository.save).not.toHaveBeenCalled();
  });

  it('rejects tickets from an unpaid purchase', async () => {
    detalleRepository.findOne.mockResolvedValueOnce({
      venta: { estado: EstadoVenta.PENDIENTE_PAGO },
    });

    await expect(
      service.validarEntrada(
        { codigoQR: 'qr-code', eventoId: evento.id },
        evento.organizadorId,
        UserRole.ORGANIZADOR,
      ),
    ).rejects.toBeInstanceOf(BadRequestException);

    expect(entradaRepository.save).not.toHaveBeenCalled();
  });

  it('prevents an organizer from validating another organizer’s event', async () => {
    await expect(
      service.validarEntrada(
        { codigoQR: 'qr-code', eventoId: evento.id },
        'otro-organizador',
        UserRole.ORGANIZADOR,
      ),
    ).rejects.toBeInstanceOf(ForbiddenException);

    expect(entradaRepository.createQueryBuilder).not.toHaveBeenCalled();
  });
});
