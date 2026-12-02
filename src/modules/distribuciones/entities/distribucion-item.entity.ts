import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn } from 'typeorm';
import { Distribucion } from './distribucion.entity';

@Entity('distribucion_items')
export class DistribucionItem {
  @PrimaryGeneratedColumn({ name: 'id_item_distribucion' })
  id_item_distribucion: number;

  @Column({ name: 'id_distribucion', type: 'int' })
  id_distribucion: number;

  @ManyToOne(() => Distribucion, (distribucion) => distribucion.items, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'id_distribucion' })
  distribucion: Distribucion;

  @Column({ name: 'id_inventario', type: 'int' })
  id_inventario: number;

  @Column({ name: 'id_lote', type: 'int' })
  id_lote: number;

  @Column({ name: 'id_medicamento', type: 'int' })
  id_medicamento: number;

  @Column({ name: 'nombre_medicamento', type: 'varchar', length: 150, nullable: true })
  nombre_medicamento?: string | null;

  @Column({ name: 'codigo_lote', type: 'varchar', length: 100, nullable: true })
  codigo_lote?: string | null;

  @Column({ name: 'cantidad_enviada', type: 'int' })
  cantidad_enviada: number;

  @Column({ type: 'varchar', default: 'PENDIENTE' })
  estado: string;

  @Column({ name: 'motivo_rechazo', type: 'varchar', length: 30, nullable: true })
  motivo_rechazo?: string | null;

  @Column({ type: 'text', nullable: true })
  observacion?: string | null;
}
