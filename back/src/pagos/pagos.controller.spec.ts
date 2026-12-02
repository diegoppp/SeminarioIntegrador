import { Test, TestingModule } from '@nestjs/testing';
import { PagosController } from './pagos.controller';
import { CheckoutService } from '../venta/checkout.service';

describe('PagosController', () => {
  let controller: PagosController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [PagosController],
      providers: [
        {
          provide: CheckoutService,
          useValue: {
            iniciarPago: jest.fn(),
            sincronizarPago: jest.fn(),
          },
        },
      ],
    }).compile();

    controller = module.get<PagosController>(PagosController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
