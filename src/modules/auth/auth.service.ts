import { Injectable, BadRequestException, UnauthorizedException, InternalServerErrorException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';

import { User } from './entities/user.entity';
// En auth.module.ts y auth.service.ts
import { Rol } from '../roles/entities/rol.entity';
import { CreateUserDto } from './dto/create-user.dto';
import { LoginUserDto } from './dto/login-user.dto';
import { JwtPayload } from './interfaces/jwt-payload.interface';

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
      const { password, id_role, id_centro, nombreCompleto, ...userData } = createUserDto;

     // Si recibes la variable como id_role, debes mapearla al nombre de la columna id_rol
    const rol = await this.rolRepository.findOne({ where: { id_rol: id_role } });
      if (!rol) throw new BadRequestException('Rol no válido');

      const user = this.userRepository.create({
        ...userData,
        nombre_completo: nombreCompleto,
        id_rol: id_role,
        id_centro: id_centro || undefined,
        rol,
        password_hash: bcrypt.hashSync(password, 10),
      });

      await this.userRepository.save(user);
      const { password_hash, ...safeUser } = user;
      return safeUser;

    } catch (error) {
      console.log(error);
      if (error.code === '23505') throw new BadRequestException('El usuario ya existe');
      throw new InternalServerErrorException('Error en el servidor, revise logs');
    }
  }

  async login(loginUserDto: LoginUserDto) {
    const { username, password } = loginUserDto;
    const user = await this.userRepository.findOne({
      where: { username: username.toLowerCase() },
      relations: ['rol', 'centro']
    });

    if (!user || !bcrypt.compareSync(password, user.password_hash)) {
      throw new UnauthorizedException('Credenciales no válidas');
    }

    return {
      token: this.getJwtToken({ id_user: user.id_user, username: user.username, id_rol: user.id_rol, id_centro: user.id_centro }),
      user: { id: user.id_user, username: user.username, nombre: user.nombre_completo }
    };
  }

  checkAuthStatus(user: User) {
    return {
      token: this.getJwtToken({ id_user: user.id_user, username: user.username, id_rol: user.id_rol, id_centro: user.id_centro }),
      user
    };
  }

  private getJwtToken(payload: JwtPayload) {
    return this.jwtService.sign(payload);
  }
}