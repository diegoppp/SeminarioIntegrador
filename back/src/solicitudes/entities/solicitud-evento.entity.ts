import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { UserEntity } from '../../users/entities/user.entity';
import { EventoEntity } from '../../eventos/entities/evento.entity';
import { EstadoSolicitud } from '../enums/solicitud.enum';
import { TipoSolicitudEvento } from '../enums/tipo-solicitud-evento.enum';

@Entity('solicitudes_evento')
export class SolicitudEventoEntity {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column()
  eventoId!: number;

  @ManyToOne(() => EventoEntity, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'eventoId' })
  evento!: EventoEntity;

  @ManyToOne(() => UserEntity, { eager: true, onDelete: 'CASCADE' })
  @JoinColumn({ name: 'usuario_id' })
  usuario!: UserEntity;

  @Column({ type: 'enum', enum: TipoSolicitudEvento })
  tipo!: TipoSolicitudEvento;

  @Column({ type: 'text' })
  motivo!: string;

  @Column({ type: 'jsonb', nullable: true })
  cambios!: Record<string, unknown> | null;

  @Column({
    type: 'enum',
    enum: EstadoSolicitud,
    default: EstadoSolicitud.PENDIENTE,
  })
  estado!: EstadoSolicitud;

  @CreateDateColumn()
  fechaCreacion!: Date;

  @Column({ type: 'timestamp', nullable: true })
  fechaResolucion!: Date | null;

  @Column({ type: 'text', nullable: true })
  comentarioAdmin!: string | null;
}
