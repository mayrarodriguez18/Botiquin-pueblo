import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn } from 'typeorm';
import { CentroSalud } from '../../auth/entities/centro-salud.entity';
import { Lote } from './lote.entity';

@Entity('inventario_centros')
export class InventarioCentro {
  @PrimaryGeneratedColumn()
  id_inventario: number;

  @ManyToOne(() => CentroSalud, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'id_centro' })
  centro: CentroSalud;

  @Column({ type: 'int' })
  id_centro: number;

  @ManyToOne(() => Lote, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'id_lote' })
  lote: Lote;

  @Column({ type: 'int' })
  id_lote: number;

  @Column({ type: 'int', default: 0 })
  stock_actual: number;

  @Column({ type: 'int', default: 10 })
  stock_minimo_alerta: number;

  @Column({ default: 'ACTIVO' })
  estado: string;
}