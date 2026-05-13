
import { Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { Lote } from './entities/lote.entity';
import { InventarioCentro } from './entities/inventario-centro.entity';
import { IngresoLoteDto } from './dto/ingreso-lote.dto';

@Injectable()
export class LotesService {
  constructor(private dataSource: DataSource) {}

  async registrarIngreso(dto: IngresoLoteDto, centroId: number) {
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
     
      const nuevoLote = queryRunner.manager.create(Lote, {
        id_medicamento: dto.id_medicamento,
        codigo_lote: dto.codigo_lote,
        fecha_vencimiento: dto.fecha_vencimiento,
      });
      const loteGuardado = await queryRunner.manager.save(nuevoLote);

      
      let inventario = await queryRunner.manager.findOne(InventarioCentro, {
        where: { id_centro: centroId, id_lote: loteGuardado.id_lote }
      });

      if (inventario) {
      
        inventario.stock_actual += dto.cantidad;
      } else {
       
        inventario = queryRunner.manager.create(InventarioCentro, {
          id_centro: centroId,
          id_lote: loteGuardado.id_lote,
          stock_actual: dto.cantidad,
          estado: 'disponible'
        });
      }

      await queryRunner.manager.save(inventario);

    
      await queryRunner.commitTransaction();
      return { message: 'Lote e inventario registrados con éxito' };

    } catch (error) {
      
      await queryRunner.rollbackTransaction();
      throw error;
    } finally {
      await queryRunner.release();
    }
  }
}