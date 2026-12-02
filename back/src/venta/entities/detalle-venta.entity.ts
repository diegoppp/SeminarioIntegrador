import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  OneToMany,
  JoinColumn,
} from 'typeorm';
import { Venta } from './venta.entity';
import { EventoEntity } from '../../eventos/entities/evento.entity';
import { SectorEntity } from '../../sectores/entities/sector.entity';
import { TarifaEntradaEntity } from '../../tarifas-entrada/entities/tarifa-entrada.entity';
import { EntryEntity } from '../../entradas/entities/entry.entity';

@Entity('detalles_venta')
export class DetalleVenta {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ type: 'int' })
  cantidad!: number;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  precioUnitario!: number;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  subtotal!: number;

  @Column({ nullable: true })
  eventoId!: number | null;

  @ManyToOne(() => EventoEntity, { nullable: true })
  @JoinColumn({ name: 'eventoId' })
  evento!: EventoEntity | null;

  @Column({ nullable: true })
  sectorId!: number | null;

  @ManyToOne(() => SectorEntity, { nullable: true })
  @JoinColumn({ name: 'sectorId' })
  sector!: SectorEntity | null;

  @Column({ nullable: true })
  tarifaEntradaId!: number | null;

  @ManyToOne(() => TarifaEntradaEntity, { nullable: true })
  @JoinColumn({ name: 'tarifaEntradaId' })
  tarifaEntrada!: TarifaEntradaEntity | null;

  @ManyToOne(() => Venta, (venta) => venta.detalleVenta, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'venta_id' })
  venta!: Venta;

  @OneToMany(() => EntryEntity, (entrada) => entrada.detalleVenta)
  entradas!: EntryEntity[];
}
