import { Entity, PrimaryGeneratedColumn, Column, OneToMany } from 'typeorm';
import { InventarioCentro } from '../../inventario_centros/entities/inventario_centro.entity';

@Entity('centros_salud')
export class CentroSalud {
  @PrimaryGeneratedColumn()
  id_centro: number;

  @Column({ 
    type: 'varchar', 
    length: 100, 
    nullable: true, // Se mantiene true para permitir la sincronización inicial
    default: 'Sin nombre' 
  })
  nombre: string;

  @Column({ 
    type: 'boolean', 
    default: false 
  })
  es_hospital_regional: boolean;

  @Column({ 
    type: 'text', 
    nullable: true 
  })
  direccion: string;

  @OneToMany(() => InventarioCentro, (inventario) => inventario.centro)
  inventarios: InventarioCentro[];
}