import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CentrosSaludService } from './centros_salud.service';
import { CentrosSaludController } from './centros_salud.controller';
import { CentroSalud } from './entities/centro_salud.entity';

@Module({
  imports: [TypeOrmModule.forFeature([CentroSalud])],
  controllers: [CentrosSaludController],
  providers: [CentrosSaludService],
  exports: [CentrosSaludService],
})
export class CentrosSaludModule {}