import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { InventarioCentrosService } from './inventario_centros.service';
import { InventarioCentrosController } from './inventario_centros.controller';
import { InventarioCentro } from './entities/inventario_centro.entity';

@Module({
  imports: [TypeOrmModule.forFeature([InventarioCentro])],
  controllers: [InventarioCentrosController],
  providers: [InventarioCentrosService],
})
export class InventarioCentrosModule {}