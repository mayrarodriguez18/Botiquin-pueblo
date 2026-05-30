import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn, OneToMany } from 'typeorm';
import { Categoria } from '../../../categorias/entities/categoria.entity';
import { Lote } from '../../lotes/entities/lote.entity'; // Asegúrate de que la ruta sea correcta

@Entity('medicamentos')
export class Medicamento {
  @PrimaryGeneratedColumn()
  id_medicamento: number;

  @Column()
  nombre: string;

  @Column()
  componente_activo: string;

  @Column()
  concentracion: string;

  // Relación con Categoría
  @ManyToOne(() => Categoria)
  @JoinColumn({ name: 'id_categoria' })
  categoria: Categoria;

  @Column({ type: 'int' })
  id_categoria: number;

  // Relación inversa con Lotes (Esto quita el error TS2339 en lote.entity.ts)
  @OneToMany(() => Lote, (lote) => lote.medicamento)
  lotes: Lote[];
}