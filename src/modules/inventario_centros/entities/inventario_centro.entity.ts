import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn } from 'typeorm';
import { CentroSalud } from '../../centros_salud/entities/centro_salud.entity';
import { Lote } from '../../lotes/entities/lote.entity';

@Entity('inventario_centros')
export class InventarioCentro {
  @PrimaryGeneratedColumn()
  id_inventario: number;

  @Column({ type: 'int' })
  stock_actual: number;

  @Column({ type: 'int' })
  stock_minimo_alerta: number;

  @Column({ type: 'varchar', length: 50, default: 'Disponible' })
  estado: string;

 
  @ManyToOne(() => CentroSalud, (centro) => centro.inventarios, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'id_centro' })
  centro: CentroSalud;

 
  @ManyToOne(() => Lote, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'id_lote' })
  lote: Lote;
}