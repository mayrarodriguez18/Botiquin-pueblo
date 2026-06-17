import { Injectable, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Rol } from '../entities/rol.entity';
import { CreateRoleDto } from '../dto/create-role.dto';

@Injectable()
export class RolesService {
  constructor(
    @InjectRepository(Rol)
    private readonly rolesRepository: Repository<Rol>,
  ) {}

  async create(createRolDto: CreateRoleDto) {
    try {
      const nuevoRol = this.rolesRepository.create({
        nombre_rol: createRolDto.nombre_rol,
        descripcion: createRolDto.descripcion,
      });
      return await this.rolesRepository.save(nuevoRol);
    } catch (error) {
      throw new BadRequestException('Error al crear el rol. Puede que ya exista uno con ese nombre.');
    }
  }

  async findAll() {
    return await this.rolesRepository.find();
  }
}