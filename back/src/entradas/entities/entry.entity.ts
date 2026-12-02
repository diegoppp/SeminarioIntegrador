import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { EventoEntity } from '../../eventos/entities/evento.entity';
import { SectorEntity } from '../../sectores/entities/sector.entity';
import { TarifaEntradaEntity } from '../../tarifas-entrada/entities/tarifa-entrada.entity';
import { CambioEstadoEntradaEntity } from './cambio-estado-entrada.entity';
import { EstadoEntrada } from '../enums/estado-entrada.enum';
import { Exclude } from 'class-transformer';
import { DetalleVenta } from '../../venta/entities/detalle-venta.entity';

@Entity('entradas')
export class EntryEntity {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  fechaEmision!: Date;

  @Column({ type: 'varchar', length: 255, nullable: true })
  codigoQR!: string | null;

  @Column({
    type: 'enum',
    enum: EstadoEntrada,
    default: EstadoEntrada.DISPONIBLE,
  })
  estado!: EstadoEntrada | string;

  @Column()
  eventoId!: number;

  @ManyToOne(() => EventoEntity, (evento) => evento.entries)
  @JoinColumn({ name: 'eventoId' })
  @Exclude()
  evento!: EventoEntity;

  @Column()
  sectorId!: number;

  // REMOVIDO: { eager: true }
  @ManyToOne(() => SectorEntity, (sector) => sector.entries)
  @JoinColumn({ name: 'sectorId' })
  sector!: SectorEntity;

  @Column({ nullable: true })
  tarifaEntradaId!: number | null;

  // REMOVIDO: { eager: true }
  @ManyToOne(() => TarifaEntradaEntity, { nullable: true })
  @JoinColumn({ name: 'tarifaEntradaId' })
  entryFee!: TarifaEntradaEntity | null;

  @OneToMany(() => CambioEstadoEntradaEntity, (cambio) => cambio.entrada)
  cambiosEstado!: CambioEstadoEntradaEntity[];

  @Column({ type: 'uuid', nullable: true })
  detalleVentaId!: string | null;

  @ManyToOne(() => DetalleVenta, (detalle) => detalle.entradas, {
    nullable: true,
  })
  @JoinColumn({ name: 'detalleVentaId' })
  @Exclude()
  detalleVenta!: DetalleVenta | null;
}
