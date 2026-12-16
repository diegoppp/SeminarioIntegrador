import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity('ubicacion_evento')
export class UbicacionEventoEntity {
  @PrimaryGeneratedColumn()
  idUbicacion!: number;

  @Column()
  nombre!: string;

  @Column()
  direccion!: string;

  @Column({ type: 'integer', nullable: true })
  capacidad!: number | null;

  @Column({ type: 'double precision', nullable: true })
  latitude!: number | null;

  @Column({ type: 'double precision', nullable: true })
  longitude!: number | null;
}
