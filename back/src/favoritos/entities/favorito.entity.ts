import {
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryColumn,
} from 'typeorm';
import { EventoEntity } from '../../eventos/entities/evento.entity';
import { UserEntity } from '../../users/entities/user.entity';

/**
 * Tabla intermedia entre usuarios y eventos (relación muchos a muchos).
 * La clave primaria son las dos columnas juntas, así la base no permite que
 * un usuario guarde dos veces el mismo evento.
 */
@Entity('favoritos')
export class FavoritoEntity {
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

  @CreateDateColumn({ name: 'creado_en', type: 'timestamp' })
  creadoEn!: Date;
}
