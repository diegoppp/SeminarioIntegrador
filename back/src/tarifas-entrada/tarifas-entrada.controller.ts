import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Post,
  UseGuards,
} from '@nestjs/common';
import { TarifasEntradaService } from './tarifas-entrada.service';
import { CreateEntryFeeDto } from './dto/create-entry-fee.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { UserRole } from '../users/enums/rol.enum';

@Controller('tarifas-entrada')
@UseGuards(JwtAuthGuard, RolesGuard)
export class TarifasEntradaController {
  constructor(private readonly tarifasService: TarifasEntradaService) {}

  @Post()
  @Roles(UserRole.ADMIN, UserRole.SUPERADMIN, UserRole.PRODUCTOR, UserRole.ORGANIZADOR)
  create(@Body() dto: CreateEntryFeeDto) {
    return this.tarifasService.create(dto);
  }

  @Get('evento/:eventoId')
  findByEvento(@Param('eventoId', ParseIntPipe) eventoId: number) {
    return this.tarifasService.findByEvento(eventoId);
  }
}
