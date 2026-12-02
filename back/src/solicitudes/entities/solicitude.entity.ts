import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
  CreateDateColumn,
} from 'typeorm';
import { UserEntity } from '../../users/entities/user.entity';
import { UserRole } from '../../users/enums/rol.enum';
import { EstadoSolicitud } from '../enums/solicitud.enum';

@Entity('solicitudes_organizador')
export class SolicitudOrganizadorEntity {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ type: 'text', nullable: true })
  motivo!: string | null;

  @Column({ type: 'enum', enum: UserRole, default: UserRole.ORGANIZADOR })
  rolSolicitado!: UserRole;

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

  @ManyToOne(() => UserEntity, { eager: true, onDelete: 'CASCADE' })
  @JoinColumn({ name: 'usuario_id' })
  usuario!: UserEntity;
}
