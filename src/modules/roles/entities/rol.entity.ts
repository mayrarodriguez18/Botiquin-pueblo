import { Entity, PrimaryGeneratedColumn, Column, OneToMany } from 'typeorm'; 
import { User } from '../../auth/entities/user.entity'; 

@Entity('roles')
export class Rol {
  @PrimaryGeneratedColumn()
  id_rol: number;

  @Column({ unique: true })
  nombre_rol: string;

  @Column({ nullable: true })
  descripcion: string;

  @OneToMany(() => User, (user) => user.rol, { cascade: true, onDelete: 'RESTRICT' })
  users: User[];
}