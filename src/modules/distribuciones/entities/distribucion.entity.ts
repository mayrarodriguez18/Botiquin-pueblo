import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
  OneToMany,
} from 'typeorm';
import { CentroSalud } from '../../auth/entities/centro-salud.entity';
import { DistribucionItem } from './distribucion-item.entity';

@Entity('distribuciones')
export class Distribucion {
  @PrimaryGeneratedColumn({ name: 'id_distribucion' })
  id_distribucion: number;

  @Column({ name: 'id_centro_origen', type: 'int', nullable: true })
  id_centro_origen?: number | null;

  @Column({ name: 'id_centro_destino', type: 'int' })
  id_centro_destino: number;

  @ManyToOne(() => CentroSalud, { nullable: true })
  @JoinColumn({ name: 'id_centro_origen' })
  centroOrigen?: CentroSalud | null;

  @ManyToOne(() => CentroSalud)
  @JoinColumn({ name: 'id_centro_destino' })
  centroDestino: CentroSalud;

  @Column({ name: 'id_usuario_envio', type: 'int', nullable: true })
  id_usuario_envio?: number | null;

  @Column({ type: 'varchar', default: 'PENDIENTE' })
  estado: string;

  @CreateDateColumn({ name: 'fecha_envio', type: 'timestamp' })
  fecha_envio: Date;

  @Column({ name: 'fecha_respuesta', type: 'timestamp', nullable: true })
  fecha_respuesta?: Date | null;

  @Column({ name: 'id_usuario_respuesta', type: 'int', nullable: true })
  id_usuario_respuesta?: number | null;

  @Column({ type: 'text', nullable: true })
  observacion?: string | null;

  @OneToMany(() => DistribucionItem, (item) => item.distribucion, {
    cascade: true,
    eager: true,
  })
  items: DistribucionItem[];
}
