import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Lote } from '../entities/lote.entity';
import { InventarioCentro } from '../entities/inventario-centro.entity';
import { CentroSalud } from '../../auth/entities/centro-salud.entity';
import { Medicamento } from '../../medicamentos/entities/medicamento.entity';
import { LotesController } from '../controller/lotes.controller';
import { LotesService } from '../services/lotes.service';

import { LotesCronService } from '../services/lotes-cron.service';
import { AuthModule } from 'src/modules/auth/module/auth.module';
import { MovimientosModule } from 'src/modules/movimientos/module/movimientos.module';
import { DistribucionesModule } from 'src/modules/distribuciones/module/distribuciones.module';

@Module({
  imports: [
    AuthModule,
    MovimientosModule,
    DistribucionesModule,
    TypeOrmModule.forFeature([
      Lote,
      InventarioCentro,
      CentroSalud,
      Medicamento,
    ]),
  ],
  controllers: [LotesController],
  providers: [LotesService,LotesCronService],
})
export class LotesModule {}
