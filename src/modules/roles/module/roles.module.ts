import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Rol } from '../entities/rol.entity';
import { RolesController } from '../controller/roles.controller';
import { RolesService } from '../services/roles.service';
import { AuthModule } from '../../auth/module/auth.module';

@Module({
  imports: [TypeOrmModule.forFeature([Rol]), AuthModule],
  controllers: [RolesController],
  providers: [RolesService],
  exports: [TypeOrmModule],
})
export class RolesModule {}