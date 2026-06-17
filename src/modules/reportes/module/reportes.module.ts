import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Lote } from '../../lotes/entities/lote.entity';
import { InventarioCentro } from '../../lotes/entities/inventario-centro.entity';
import { CentroSalud } from '../../auth/entities/centro-salud.entity';
import { Medicamento } from '../../medicamentos/entities/medicamento.entity';
import { ReportesController } from '../controller/reportes.controller';
import { ReportesService } from '../services/reportes.service';
import { AuthModule } from '../../auth/module/auth.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Lote, InventarioCentro, CentroSalud, Medicamento]),
    AuthModule,
  ],
  controllers: [ReportesController],
  providers: [ReportesService],
})
export class ReportesModule {}
