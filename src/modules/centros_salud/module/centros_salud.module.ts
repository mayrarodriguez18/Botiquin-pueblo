import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CentrosSaludService } from '../services/centros_salud.service';
import { CentrosSaludController } from '../controller/centros_salud.controller';
import { CentroSalud } from '../../auth/entities/centro-salud.entity';
import { AuthModule } from '../../auth/module/auth.module';

@Module({
  imports: [TypeOrmModule.forFeature([CentroSalud]), AuthModule],
  controllers: [CentrosSaludController],
  providers: [CentrosSaludService],
  exports: [CentrosSaludService],
})
export class CentrosSaludModule {}