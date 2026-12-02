import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { AuthModule } from '../../auth/module/auth.module';
import { MovimientosModule } from '../../movimientos/module/movimientos.module';
import { Distribucion } from '../entities/distribucion.entity';
import { DistribucionItem } from '../entities/distribucion-item.entity';
import { DistribucionesController } from '../controller/distribuciones.controller';
import { DistribucionesService } from '../services/distribuciones.service';

@Module({
  imports: [
    AuthModule,
    MovimientosModule,
    TypeOrmModule.forFeature([Distribucion, DistribucionItem]),
  ],
  controllers: [DistribucionesController],
  providers: [DistribucionesService],
  exports: [DistribucionesService],
})
export class DistribucionesModule {}
