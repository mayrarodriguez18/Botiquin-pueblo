import {
  Injectable,
  BadRequestException,
  UnauthorizedException,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';

import { User } from '../entities/user.entity';
import { Rol } from '../../roles/entities/rol.entity';
import { CreateUserDto } from '../dto/create-user.dto';
import { LoginUserDto } from '../dto/login-user.dto';
import { UpdateUserDto } from '../dto/update-user.dto';
import { JwtPayload } from '../interfaces/jwt-payload.interface';

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,

    @InjectRepository(Rol)
    private readonly rolRepository: Repository<Rol>,

    private readonly jwtService: JwtService,
  ) {}

  async create(createUserDto: CreateUserDto) {
    try {
      const {
        password,
        id_rol,
        id_centro,
        nombreCompleto,
        username,
        ...userData
      } = createUserDto;

      const rol = await this.rolRepository.findOne({
        where: { id_rol },
      });

      if (!rol) {
        throw new BadRequestException('Rol no válido');
      }

      const user = this.userRepository.create({
        ...userData,
        username: username.toLowerCase(),
        nombre_completo: nombreCompleto,
        id_rol,
        id_centro: id_centro ?? null,
        rol,
        password_hash: bcrypt.hashSync(password, 12),
      });

      await this.userRepository.save(user);

      const { password_hash, ...safeUser } = user;

      return safeUser;
    } catch (error) {
      console.error('ERROR COMPLETO:', error);

      if (error.code === '23505') {
        throw new BadRequestException('El usuario ya existe');
      }

      throw error;
    }
  }

  async login(loginUserDto: LoginUserDto) {
    const { username, password } = loginUserDto;

    const user = await this.userRepository.findOne({
      where: { username: username.toLowerCase() },
      relations: ['rol', 'centro'],
    });

    if (!user || !bcrypt.compareSync(password, user.password_hash)) {
      throw new UnauthorizedException('Credenciales no válidas');
    }

    return {
      token: this.getJwtToken({
        id_user: user.id_user,
        username: user.username,
        id_rol: user.id_rol,
        id_centro: user.id_centro ?? null,
      }),
      user: {
        id: user.id_user,
        username: user.username,
        nombre: user.nombre_completo,
      },
    };
  }

  checkAuthStatus(user: User) {
    return {
      token: this.getJwtToken({
        id_user: user.id_user,
        username: user.username,
        id_rol: user.id_rol,
        id_centro: user.id_centro ?? null,
      }),
      user,
    };
  }

  async findAllUsers(centroId?: number, userRol?: string) {
    const where: any = {};
    if (centroId && userRol !== 'ADMINGENERAL') {
      where.id_centro = centroId;
    }
    return await this.userRepository.find({
      where,
      relations: ['rol', 'centro'],
      order: { id_user: 'ASC' },
      select: {
        id_user: true,
        nombre_completo: true,
        username: true,
        estado: true,
        id_rol: true,
        id_centro: true,
      },
    });
  }

  async findOneUser(id: number) {
    const user = await this.userRepository.findOne({
      where: { id_user: id },
      relations: ['rol', 'centro'],
    });
    if (!user) throw new NotFoundException(`Usuario con ID ${id} no encontrado`);
    const { password_hash, ...safeUser } = user;
    return safeUser;
  }

  async updateUser(id: number, updateUserDto: UpdateUserDto) {
    const user = await this.userRepository.findOne({
      where: { id_user: id },
      relations: ['rol'],
    });
    if (!user) throw new NotFoundException(`Usuario con ID ${id} no encontrado`);

    if (updateUserDto.nombreCompleto) user.nombre_completo = updateUserDto.nombreCompleto;
    if (updateUserDto.username) user.username = updateUserDto.username.toLowerCase();
    if (updateUserDto.estado !== undefined) user.estado = updateUserDto.estado;
    if (updateUserDto.id_rol) {
      const rol = await this.rolRepository.findOne({ where: { id_rol: updateUserDto.id_rol } });
      if (!rol) throw new BadRequestException('Rol no válido');
      user.id_rol = updateUserDto.id_rol;
      user.rol = rol;
    }
    if (updateUserDto.id_centro !== undefined) user.id_centro = updateUserDto.id_centro;
    if (updateUserDto.password) user.password_hash = bcrypt.hashSync(updateUserDto.password, 12);

    await this.userRepository.save(user);
    const { password_hash, ...safeUser } = user;
    return safeUser;
  }

  async removeUser(id: number) {
    const user = await this.userRepository.findOneBy({ id_user: id });
    if (!user) throw new NotFoundException(`Usuario con ID ${id} no encontrado`);
    await this.userRepository.remove(user);
    return { message: 'Usuario eliminado correctamente' };
  }

  private getJwtToken(payload: JwtPayload) {
    return this.jwtService.sign(payload);
  }
}