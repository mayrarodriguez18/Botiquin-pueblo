import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { MovimientoInventario } from '../entities/movimiento-inventario.entity';
import { MovimientosService } from '../services/movimientos.service';
import { MovimientosController } from '../controller/movimientos.controller';
import { AuthModule } from 'src/modules/auth/module/auth.module';

@Module({
  imports: [
    AuthModule,
    TypeOrmModule.forFeature([MovimientoInventario]),
  ],
  controllers: [MovimientosController],
  providers: [MovimientosService],
  exports: [MovimientosService],
})
export class MovimientosModule {}