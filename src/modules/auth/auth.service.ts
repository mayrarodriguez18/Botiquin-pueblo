import {
  Injectable,
  BadRequestException,
  UnauthorizedException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { User } from './entities/user.entity';
import { Rol } from './entities/rol.entity';
import { CreateUserDto } from './dto/create-user.dto';
import { LoginUserDto } from './dto/login-user.dto';
import { JwtPayload } from './interfaces/jwt-payload.interface';
import { ValidRoles } from './interfaces';

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    @InjectRepository(Rol)
    private readonly rolRepository: Repository<Rol>,
    private readonly jwtService: JwtService,
  ) {}

  async create(
    createUserDto: CreateUserDto,
  ): Promise<Omit<User, 'password_hash'>> {
    try {
      const { password, id_role, id_centro, ...userData } = createUserDto;

      const rol = await this.rolRepository.findOne({ where: { id_role } });
      if (!rol) {
        throw new BadRequestException('Rol no válido');
      }

      if (rol.nombre === ValidRoles.admin_centro && id_centro == null) {
        throw new BadRequestException(
          'El admin_centro requiere un id_centro válido',
        );
      }

      const hashedPassword = bcrypt.hashSync(password, 10);

      // 1. Usamos undefined en lugar de null para evitar el error TS2769
      const user = this.userRepository.create({
        ...userData,
        id_centro: id_centro || undefined, 
        rol,
        password_hash: hashedPassword,
      });

      // 2. Forzamos el guardado como un objeto User único
      const savedUser = await this.userRepository.save(user);

      // 3. Desestructuración segura para eliminar la contraseña
      const { password_hash, ...safeUser } = savedUser;
      return safeUser as Omit<User, 'password_hash'>;

    } catch (error) {
      const dbError = error as { code?: string };
      if (dbError.code === '23505') {
        throw new BadRequestException('El username ya existe');
      }
      if (dbError.code === '23503') {
        throw new BadRequestException('Rol o centro de salud no válido');
      }
      throw error;
    }
  }

  async login(loginUserDto: LoginUserDto) {
    const { username, password } = loginUserDto;

    const user = await this.userRepository.findOne({
      where: { username: username.toLowerCase() },
      relations: ['rol', 'centro'],
      select: {
        id_user: true,
        username: true,
        password_hash: true,
        estado: true,
        nombre_completo: true,
        id_centro: true,
      },
    });

    if (!user) throw new UnauthorizedException('Credenciales inválidas');
    if (!user.estado) throw new UnauthorizedException('Usuario inactivo');

    const isPasswordValid = bcrypt.compareSync(password, user.password_hash);
    if (!isPasswordValid) {
      throw new UnauthorizedException('Credenciales inválidas');
    }

    if (!user.rol) {
      throw new UnauthorizedException('Usuario sin rol asignado');
    }

    const payload: JwtPayload = {
  id_user: user.id_user,
  username: user.username,
  id_rol: user.rol.id_role,
  id_centro: user.id_centro ?? null, // <--- Esto soluciona el error TS2322
};
    const token = this.jwtService.sign(payload);

    return {
      token,
      user: {
        id: user.id_user,
        nombre_completo: user.nombre_completo,
        username: user.username,
        rol: user.rol.nombre,
        id_centro: user.id_centro,
        centroNombre: user.centro?.nombre || null,
      },
    };
  }

  checkAuthStatus(user: User) {
    if (!user.rol) {
      throw new UnauthorizedException('Usuario sin rol asignado');
    }
const payload: JwtPayload = {
  id_user: user.id_user,
  username: user.username,
  id_rol: user.rol.id_role,
  id_centro: user.id_centro ?? null, // <--- Esto soluciona el error TS2322
};
    const token = this.jwtService.sign(payload);
    
    const { password_hash, ...safeUser } = user;
    return { token, user: safeUser };
  }
}