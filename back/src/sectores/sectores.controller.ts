import {
  Body,
  Controller,
  Get,
  Post,
  UseGuards,
} from '@nestjs/common';
import { SectoresService } from './sectores.service';
import { CreateSectorDto } from './dto/create-sector.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { UserRole } from '../users/enums/rol.enum';

@Controller('sectores')
@UseGuards(JwtAuthGuard, RolesGuard)
export class SectoresController {
  constructor(private readonly sectoresService: SectoresService) {}

  @Post()
  @Roles(UserRole.ADMIN, UserRole.SUPERADMIN, UserRole.PRODUCTOR, UserRole.ORGANIZADOR)
  create(@Body() dto: CreateSectorDto) {
    return this.sectoresService.create(dto);
  }

  @Get()
  findAll() {
    return this.sectoresService.findAll();
  }
}
