import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { MedioDePago } from './medio-de-pago.entity';
export enum EstadoCobro {
  PENDIENTE = 'PENDIENTE',
  APROBADO = 'APROBADO',
  RECHAZADO = 'RECHAZADO',
}

@Entity('cobros')
export class Cobro {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @CreateDateColumn({ type: 'timestamp' })
  fechaCobro!: Date;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  monto!: number;

  @Column({ type: 'enum', enum: EstadoCobro, default: EstadoCobro.PENDIENTE })
  estadoCobro!: EstadoCobro;

  @Column({ type: 'varchar', nullable: true })
  idTransaccion?: string;

  /** ID de la order de Checkout Pro. */
  @Column({ type: 'varchar', nullable: true })
  ordenId?: string | null;

  /** URL a la que se redirige al comprador. */
  @Column({ type: 'varchar', length: 1000, nullable: true })
  urlCheckout?: string | null;

  /** Estado crudo informado por Mercado Pago (approved, pending, rejected...). */
  @Column({ type: 'varchar', nullable: true })
  estadoExterno?: string | null;

  /** Respuesta/auditoría de la order de Mercado Pago. */
  @Column({ type: 'jsonb', nullable: true })
  respuestaExterna?: Record<string, unknown> | null;

  @ManyToOne(() => MedioDePago, { eager: true, nullable: true })
  @JoinColumn({ name: 'medio_de_pago_id' })
  medioDePago?: MedioDePago;
}
