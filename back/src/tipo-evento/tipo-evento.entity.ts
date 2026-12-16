import { EventoEntity } from 'src/eventos/entities/evento.entity';
import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryColumn,
} from 'typeorm';

@Entity('tipo_evento')
export class TipoEventoEntity {
  @PrimaryColumn()
  nombre!: string;

  @Column()
  descripcion!: string;

  @OneToMany(() => EventoEntity, (evento) => evento.tipoEvento)
  eventos!: EventoEntity[];
}