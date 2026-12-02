import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { SectorEntity } from './entities/sector.entity';
import { CreateSectorDto } from './dto/create-sector.dto';

@Injectable()
export class SectoresService {
  constructor(
    @InjectRepository(SectorEntity)
    private readonly sectorRepo: Repository<SectorEntity>,
  ) {}

  create(dto: CreateSectorDto) {
    return this.sectorRepo.save(this.sectorRepo.create(dto));
  }

  findAll() {
    return this.sectorRepo.find({ order: { id: 'ASC' } });
  }
}
