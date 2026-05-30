import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { Medicamento } from '../../medicamentos/entities/medicamento.entity';

@Entity('lotes')
export class Lote {
  @PrimaryGeneratedColumn()
  id_lote: number;

  @Column({ name: 'codigo_lote', type: 'varchar', length: 60 })
  codigo_lote: string;

  @Column({ name: 'fecha_vencimiento', type: 'date' })
  fecha_vencimiento: Date;

  @Column({ type: 'int' }) // Añadimos la cantidad para que se guarde en la DB
  cantidad: number;

  // Relación con el Medicamento
// Cambia la línea 25 por esta:
@ManyToOne(() => Medicamento, { nullable: false })
@JoinColumn({ name: 'id_medicamento' })
medicamento: Medicamento;

  @Column({ type: 'int' }) // Esta es la columna que evita el error de "null value"
  id_medicamento: number;
}