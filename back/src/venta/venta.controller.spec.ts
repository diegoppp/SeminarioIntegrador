import { Test, TestingModule } from '@nestjs/testing';
import { VentaController } from './venta.controller';
import { CheckoutService } from './checkout.service';

describe('VentaController', () => {
  let controller: VentaController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [VentaController],
      providers: [
        {
          provide: CheckoutService,
          useValue: {
            crearReserva: jest.fn(),
            expirarReservasVencidas: jest.fn(),
            misVentas: jest.fn(),
            findAll: jest.fn(),
            obtenerVenta: jest.fn(),
          },
        },
      ],
    }).compile();

    controller = module.get<VentaController>(VentaController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
