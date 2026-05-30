import { Injectable, BadRequestException } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { Lote } from './entities/lote.entity';
import { InventarioCentro } from './entities/inventario-centro.entity';
import { IngresoLoteDto } from './dto/ingreso-lote.dto';

@Injectable()
export class LotesService {
  constructor(private dataSource: DataSource) {}

  async findAll() {
    return await this.dataSource.getRepository(Lote).find({
      order: { id_lote: 'DESC' },
      take: 20
    });
  }

  async registrarIngreso(dto: IngresoLoteDto, centroId?: number) {
    const idCentroFinal = centroId || dto['id_centro'];
    
    if (!idCentroFinal) {
      throw new BadRequestException('El ID del centro de salud es obligatorio para registrar el inventario.');
    }

    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      const nuevoLote = new Lote();
      nuevoLote.codigo_lote = dto.codigo_lote;
      nuevoLote.fecha_vencimiento = new Date(dto.fecha_vencimiento);
      nuevoLote.id_medicamento = Number(dto.id_medicamento);
      
      // 🟢 ASIGNACIÓN CORREGIDA: Ahora la cantidad se guarda correctamente
      nuevoLote.cantidad = Number(dto.cantidad); 

      const loteGuardado = await queryRunner.manager.save(nuevoLote);

      let inventario = await queryRunner.manager.findOne(InventarioCentro, {
        where: { 
          id_centro: Number(idCentroFinal), 
          id_lote: loteGuardado.id_lote 
        }
      });

      if (inventario) {
        inventario.stock_actual = Number(inventario.stock_actual) + Number(dto.cantidad);
      } else {
        inventario = new InventarioCentro();
        inventario.id_centro = Number(idCentroFinal);
        inventario.id_lote = loteGuardado.id_lote;
        inventario.stock_actual = Number(dto.cantidad);
        inventario.estado = 'ACTIVO';
        inventario.stock_minimo_alerta = 10; 
      }

      await queryRunner.manager.save(inventario);

      await queryRunner.commitTransaction();
      
      return { 
        message: 'Lote e inventario registrados con éxito en el Botiquín',
        id_lote: loteGuardado.id_lote,
        id_centro: Number(idCentroFinal),
        stock_total: inventario.stock_actual
      };

    } catch (error) {
      await queryRunner.rollbackTransaction();
      console.error("❌ ERROR EN TRANSACCION:", error.message); 
      throw error;
    } finally {
      await queryRunner.release();
    }
  }
}