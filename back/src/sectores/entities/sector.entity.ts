import { Column, Entity, OneToMany, PrimaryGeneratedColumn } from 'typeorm';
import { TarifaEntradaEntity } from '../../tarifas-entrada/entities/tarifa-entrada.entity';
import { EntryEntity } from '../../entradas/entities/entry.entity';

@Entity('sectores')
export class SectorEntity {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ unique: true })
  nombre!: string;

  @Column()
  capacidad!: number;

  @OneToMany(() => TarifaEntradaEntity, (tarifa) => tarifa.sector)
  entryFees!: TarifaEntradaEntity[];

  @OneToMany(() => EntryEntity, (entrada) => entrada.sector)
  entries!: EntryEntity[];
}




