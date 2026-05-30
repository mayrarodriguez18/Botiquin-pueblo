import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn } from 'typeorm';
import { CentroSalud } from '../../auth/entities/centro-salud.entity';
import { Lote } from '../../lotes/entities/lote.entity';

@Entity('inventario_centros')
export class InventarioCentro {
  @PrimaryGeneratedColumn()
  id_inventario: number;

  // Relación normal (sin los campos que dieron error)
  @ManyToOne(() => CentroSalud)
  @JoinColumn({ name: 'id_centro' })
  centro: CentroSalud;

  // Columna física
  @Column({ name: 'id_centro', type: 'int' })
  id_centro: number;

  @ManyToOne(() => Lote)
  @JoinColumn({ name: 'id_lote' })
  lote: Lote;

  @Column({ name: 'id_lote', type: 'int' })
  id_lote: number;

  @Column({ type: 'int', default: 0 })
  stock_actual: number;

  @Column({ type: 'int', default: 10 })
  stock_minimo_alerta: number;

  @Column({ default: 'ACTIVO' })
  estado: string;
}