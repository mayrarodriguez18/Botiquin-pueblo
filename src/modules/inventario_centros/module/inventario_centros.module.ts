import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { InventarioCentrosService } from '../services/inventario_centros.service';
import { InventarioCentrosController } from '../controller/inventario_centros.controller';
import { InventarioCentro } from '../../lotes/entities/inventario-centro.entity';
import { AuthModule } from '../../auth/module/auth.module';

@Module({
  imports: [TypeOrmModule.forFeature([InventarioCentro]), AuthModule],
  controllers: [InventarioCentrosController],
  providers: [InventarioCentrosService],
})
export class InventarioCentrosModule {}