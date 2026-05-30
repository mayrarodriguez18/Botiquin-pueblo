import { Entity, PrimaryGeneratedColumn, Column, OneToMany } from 'typeorm'; // <--- ESTA LÍNEA FALTA
import { User } from '../../auth/entities/user.entity'; // Ajusta la ruta según tu proyecto

@Entity('roles')
export class Rol {
  @PrimaryGeneratedColumn()
  id_rol: number;

  @Column({ unique: true })
  nombre_rol: string;

  @Column({ nullable: true })
  descripcion: string;

  @OneToMany(() => User, (user) => user.rol)
  users: User[];
}