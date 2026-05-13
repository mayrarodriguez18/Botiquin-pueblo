// src/modules/auth/entities/user.entity.ts
import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn } from 'typeorm';
import { Rol } from './rol.entity';
import { CentroSalud } from './centro-salud.entity';

@Entity('usuarios')
export class User {
  @PrimaryGeneratedColumn()
  id_user: number;

  @Column()
  nombre_completo: string;

  @Column({ unique: true })
  username: string;

  @Column() 
  password_hash: string;

  @Column({ default: true })
  estado: boolean;

 @Column({ type: 'int', nullable: true })
   id_centro?: number | null;

  @ManyToOne(() => Rol)
  @JoinColumn({ name: 'id_rol' })
  rol: Rol;

  
  @ManyToOne(() => CentroSalud)
  @JoinColumn({ name: 'id_centro' })
  centro: CentroSalud; 
}