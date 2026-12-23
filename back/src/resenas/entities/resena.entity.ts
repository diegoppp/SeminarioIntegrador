import {
  Check,
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryColumn,
} from 'typeorm';
import { EventoEntity } from '../../eventos/entities/evento.entity';
import { UserEntity } from '../../users/entities/user.entity';

@Entity('resenas')
@Check('resenas_puntuacion_valida', '"puntuacion" BETWEEN 1 AND 5')
export class ResenaEntity {
  @PrimaryColumn({ name: 'usuario_id', type: 'uuid' })
  usuarioId!: string;

  @PrimaryColumn({ name: 'evento_id', type: 'int' })
  eventoId!: number;

  @ManyToOne(() => UserEntity, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'usuario_id' })
  usuario!: UserEntity;

  @ManyToOne(() => EventoEntity, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'evento_id' })
  evento!: EventoEntity;

  @Column({ type: 'int' })
  puntuacion!: number;

  @Column({ type: 'varchar', length: 500 })
  comentario!: string;

  @CreateDateColumn({ name: 'creado_en', type: 'timestamp' })
  creadoEn!: Date;
}
