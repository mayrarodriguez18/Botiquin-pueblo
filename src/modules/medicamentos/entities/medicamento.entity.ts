
import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn } from 'typeorm';

import { Categoria } from '../../../categorias/entities/categoria.entity';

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

  @ManyToOne(() => Categoria)
  @JoinColumn({ name: 'id_categoria' })
  categoria: Categoria;
}