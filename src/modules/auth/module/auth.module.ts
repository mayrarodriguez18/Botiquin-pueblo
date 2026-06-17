import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PassportModule } from '@nestjs/passport';
import { JwtModule } from '@nestjs/jwt';
import { ConfigModule, ConfigService } from '@nestjs/config';


import { AuthService } from '../services/auth.service';
import { CentrosService } from '../centros.service';
import { CentrosController } from '../centros.controller';
import { UserRoleGuard } from '../guards';
import { JwtStrategy } from '../strategies/jwt.strategy';
import { CentroSalud } from '../entities/centro-salud.entity';
import { Rol } from 'src/modules/roles/entities/rol.entity';
import { User } from '../entities/user.entity';
import { AuthController } from '../controller/auth.controller';

@Module({
  controllers: [AuthController, CentrosController],
  providers: [
    AuthService, 
    JwtStrategy, 
    UserRoleGuard, 
    CentrosService
  ],
  imports: [
    
    ConfigModule,
    
   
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
          signOptions: { expiresIn: '2h' },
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
    AuthService, 
  ],
})
export class AuthModule {}