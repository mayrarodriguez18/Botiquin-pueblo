import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PassportModule } from '@nestjs/passport';
import { JwtModule } from '@nestjs/jwt';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { AuthService } from './auth.service';
import { AuthController } from './auth.controller';
import { User } from './entities/user.entity';
// En auth.module.ts y auth.service.ts
import { Rol } from '../roles/entities/rol.entity';
import { CentroSalud } from './entities/centro-salud.entity';
import { JwtStrategy } from './strategies/jwt.strategy';
import { UserRoleGuard } from './guards';
import { CentrosController } from './centros.controller';
import { CentrosService } from './centros.service';

@Module({
  controllers: [AuthController, CentrosController],
  providers: [
    AuthService, 
    JwtStrategy, 
    UserRoleGuard, 
    CentrosService
  ],
  imports: [
    // Importamos ConfigModule primero para asegurar que las variables de entorno estén listas
    ConfigModule,
    
    // Definimos las entidades que este módulo manejará
    TypeOrmModule.forFeature([User, Rol, CentroSalud]),
    
    PassportModule.register({ defaultStrategy: 'jwt' }),

    JwtModule.registerAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => {
        const secret = configService.get('JWT_SECRET');
        if (!secret) {
          throw new Error('JWT_SECRET no está definido en las variables de entorno');
        }
        return {
          secret: secret,
          signOptions: { expiresIn: '8h' },
        };
      },
    }),
  ],
  exports: [
    TypeOrmModule,
    JwtStrategy,
    PassportModule,
    JwtModule,
    UserRoleGuard,
    AuthService, // Exportamos el servicio por si otros módulos necesitan validar usuarios
  ],
})
export class AuthModule {}