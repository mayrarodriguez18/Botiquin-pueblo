import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn } from 'typeorm';
import { Rol } from '../../roles/entities/rol.entity';
import { CentroSalud } from './centro-salud.entity';

@Entity('usuarios')
export class User {
  @PrimaryGeneratedColumn()
  id_user: number;

  @Column({ name: 'nombre_completo' }) 
  nombre_completo: string;

  @Column({ unique: true })
  username: string;

  @Column() 
  password_hash: string;

  @Column({ default: true })
  estado: boolean;

  // Manejo manual de IDs para evitar conflictos de TypeORM
  @Column({ type: 'int' })
  id_rol: number;

  @Column({ type: 'int', nullable: true })
  id_centro: number;

  // Relaciones (Solo para lectura/carga de datos)
  @ManyToOne(() => Rol, { eager: true })
  @JoinColumn({ name: 'id_rol' })
  rol: Rol;

  @ManyToOne(() => CentroSalud, { nullable: true, eager: true })
  @JoinColumn({ name: 'id_centro' })
  centro: CentroSalud;
}