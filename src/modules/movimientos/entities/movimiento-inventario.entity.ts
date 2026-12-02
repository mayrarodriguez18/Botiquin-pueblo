import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
  CreateDateColumn,
} from 'typeorm';
import { Medicamento } from '../../medicamentos/entities/medicamento.entity';
import { Lote } from '../../lotes/entities/lote.entity';
import { CentroSalud } from '../../auth/entities/centro-salud.entity';
import { User } from '../../auth/entities/user.entity';

@Entity('movimientos_inventario')
export class MovimientoInventario {
  @PrimaryGeneratedColumn()
  id_movimiento: number;

  @Column({ name: 'tipo_movimiento', type: 'varchar', length: 20 })
  tipo_movimiento: 'ENTRADA' | 'SALIDA';

  @Column({ name: 'id_medicamento', type: 'int', nullable: true })
  id_medicamento: number | null;

  @ManyToOne(() => Medicamento, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'id_medicamento' })
  medicamento: Medicamento | null;

  @Column({ name: 'id_lote', type: 'int', nullable: true })
  id_lote: number | null;

  @ManyToOne(() => Lote, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'id_lote' })
  lote: Lote | null;

  @Column({ name: 'id_centro', type: 'int', nullable: true })
  id_centro: number | null;

  @ManyToOne(() => CentroSalud, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'id_centro' })
  centro: CentroSalud | null;

  @Column({ name: 'id_centro_origen', type: 'int', nullable: true })
  id_centro_origen: number | null;

  @ManyToOne(() => CentroSalud, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'id_centro_origen' })
  centroOrigen: CentroSalud | null;

  @Column({ name: 'id_centro_destino', type: 'int', nullable: true })
  id_centro_destino: number | null;

  @ManyToOne(() => CentroSalud, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'id_centro_destino' })
  centroDestino: CentroSalud | null;

  @Column({ name: 'id_inventario', type: 'int', nullable: true })
  id_inventario: number | null;

  @Column({ type: 'int' })
  cantidad: number;

  @Column({ name: 'id_usuario', type: 'int', nullable: true })
  id_usuario: number | null;

  @ManyToOne(() => User, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'id_usuario' })
  usuario: User | null;

  @CreateDateColumn({ name: 'fecha_movimiento' })
  fecha_movimiento: Date;

  @Column({ type: 'varchar', length: 255, nullable: true })
  descripcion: string | null;
}