import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { TarifaEntradaEntity } from './entities/tarifa-entrada.entity';
import { CreateEntryFeeDto } from './dto/create-entry-fee.dto';
import { EventoEntity } from '../eventos/entities/evento.entity';
import { SectorEntity } from '../sectores/entities/sector.entity';

@Injectable()
export class TarifasEntradaService {
  constructor(
    @InjectRepository(TarifaEntradaEntity)
    private readonly tarifaRepo: Repository<TarifaEntradaEntity>,
    @InjectRepository(EventoEntity)
    private readonly eventoRepo: Repository<EventoEntity>,
    @InjectRepository(SectorEntity)
    private readonly sectorRepo: Repository<SectorEntity>,
  ) {}

  async create(dto: CreateEntryFeeDto) {
    const evento = await this.eventoRepo.findOne({ where: { id: dto.eventoId } });
    if (!evento) throw new NotFoundException('Evento no encontrado');

    const sector = await this.sectorRepo.findOne({ where: { id: dto.sectorId } });
    if (!sector) throw new NotFoundException('Sector no encontrado');

    if (dto.monto <= 0) {
      throw new BadRequestException('El monto debe ser mayor a cero');
    }

    const existente = await this.tarifaRepo.findOne({
      where: { eventoId: dto.eventoId, sectorId: dto.sectorId },
    });
    if (existente) {
      throw new ConflictException('Ya existe una tarifa para ese evento y sector');
    }

    const tarifa = this.tarifaRepo.create(dto);
    return this.tarifaRepo.save(tarifa);
  }

  findByEvento(eventoId: number) {
    return this.tarifaRepo.find({
      where: { eventoId },
      relations: { sector: true },
      order: { id: 'ASC' },
    });
  }
}
