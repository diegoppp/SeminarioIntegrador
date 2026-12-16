import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
  OneToMany,
} from 'typeorm';
import { TipoEventoEntity } from '../../tipo-evento/tipo-evento.entity';
import { UbicacionEventoEntity } from '../../ubicacion-evento/entities/ubicacion-evento.entity';
import { EntryEntity } from '../../entradas/entities/entry.entity';
import { TarifaEntradaEntity } from '../../tarifas-entrada/entities/tarifa-entrada.entity';
import { CambioEstadoEventoEntity } from './cambio-estado-evento.entity';
import { EstadoEvento } from '../enums/estado-evento.enum';
import { UserEntity } from '../../users/entities/user.entity';

@Entity('eventos')
export class EventoEntity {
  @PrimaryGeneratedColumn()
  id!: number;

  /**
   * Organizador dueño del evento. Se usa para permisos y administración; la
   * cuenta que cobra es la cuenta única configurada para la demo.
   */
  @Column({ name: 'organizador_id', type: 'uuid', nullable: true })
  organizadorId!: string | null;

  @ManyToOne(() => UserEntity, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'organizador_id' })
  organizador?: UserEntity | null;

  @Column()
  nombre!: string;

  @Column()
  descripcion!: string;

  @Column({
    type: 'enum',
    enum: EstadoEvento,
    default: EstadoEvento.ACTIVO,
  })
  estadoEvento!: EstadoEvento;

  @Column()
  fechaHoraInicio!: Date;

  @Column()
  fechaHoraFin!: Date;

  @Column({ name: 'tipoEventoNombre' })
  tipoEventoNombre!: string;

  // REMOVIDO: { eager: true }
  @ManyToOne(() => TipoEventoEntity)
  @JoinColumn({ name: 'tipoEventoNombre', referencedColumnName: 'nombre' })
  tipoEvento!: TipoEventoEntity;

  // REMOVIDO: { eager: true }
  @ManyToOne(() => UbicacionEventoEntity)
  @JoinColumn({ name: 'idUbicacion' })
  ubicacionEvento!: UbicacionEventoEntity;

  @OneToMany(() => EntryEntity, (entrada) => entrada.evento)
  entries!: EntryEntity[];

  @OneToMany(() => TarifaEntradaEntity, (tarifa) => tarifa.evento)
  tarifasEntrada!: TarifaEntradaEntity[];

  @OneToMany(() => CambioEstadoEventoEntity, (cambio) => cambio.evento)
  cambiosEstado!: CambioEstadoEventoEntity[];

  @Column({ type: 'varchar', length: 255, nullable: true })
  imagenArchivo!: string | null;
}
