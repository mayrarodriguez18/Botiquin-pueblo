import { Entity, PrimaryGeneratedColumn, Column, OneToMany } from 'typeorm';

import { Medicamento } from '../../medicamentos/entities/medicamento.entity';
@Entity('categorias')
export class Categoria {
  @PrimaryGeneratedColumn({ name: 'id' })
  id_categoria: number;

  @Column()
  nombre: string;

  
  @OneToMany(() => Medicamento, (medicamento) => medicamento.categoria)
  medicamentos: Medicamento[];
}