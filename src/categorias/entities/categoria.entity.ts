import { Entity, PrimaryGeneratedColumn, Column, OneToMany } from 'typeorm';

import { Medicamento } from '../../modules/medicamentos/entities/medicamento.entity';
@Entity('categorias')
export class Categoria {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  nombre: string;

  
  @OneToMany(() => Medicamento, (medicamento) => medicamento.categoria)
  medicamentos: Medicamento[];
}