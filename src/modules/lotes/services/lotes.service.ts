import { Injectable, BadRequestException, NotFoundException, Logger } from '@nestjs/common';
import { DataSource, In } from 'typeorm';
import { Lote } from '../entities/lote.entity';
import { InventarioCentro } from '../entities/inventario-centro.entity';
import { IngresoLoteDto } from '../dto/ingreso-lote.dto';
import { UpdateLoteDto } from '../dto/update-lote.dto';

@Injectable()
export class LotesService {
  private readonly logger = new Logger(LotesService.name);
  constructor(private dataSource: DataSource) {}

  async findAll(centroId?: number) {
    const where: any = {};
    if (centroId) {
      const inventarioCentros = await this.dataSource.getRepository(InventarioCentro).find({
        where: { id_centro: centroId },
        select: ['id_lote'],
      });
      if (inventarioCentros.length === 0) return [];
      where.id_lote = In(inventarioCentros.map((i) => i.id_lote));
    }
    return await this.dataSource.getRepository(Lote).find({
      where,
      order: { id_lote: 'DESC' },
      take: 50,
      relations: ['medicamento'],
    });
  }

  async registrarIngreso(dto: IngresoLoteDto, centroId?: number) {
    const idCentroFinal = centroId ?? dto.id_centro;
    
    if (!idCentroFinal) {
      throw new BadRequestException('El ID del centro de salud es obligatorio para registrar el inventario.');
    }

    const fechaVencimiento = new Date(dto.fecha_vencimiento);
    const hoy = new Date();
    hoy.setHours(0, 0, 0, 0);
    if (fechaVencimiento <= hoy) {
      throw new BadRequestException('La fecha de vencimiento debe ser una fecha futura');
    }

    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      const nuevoLote = new Lote();
      nuevoLote.codigo_lote = dto.codigo_lote;
      nuevoLote.fecha_vencimiento = fechaVencimiento;
      nuevoLote.id_medicamento = dto.id_medicamento;
      nuevoLote.cantidad = dto.cantidad;

      const loteGuardado = await queryRunner.manager.save(nuevoLote);

      let inventario = await queryRunner.manager.findOne(InventarioCentro, {
        where: { 
          id_centro: idCentroFinal, 
          id_lote: loteGuardado.id_lote 
        }
      });

      if (inventario) {
        if (inventario.estado === 'VENCIDO') {
          throw new BadRequestException('No se puede registrar ingreso en un lote vencido');
        }
        inventario.stock_actual += dto.cantidad;
        if (inventario.estado === 'AGOTADO') {
          inventario.estado = 'ACTIVO';
        }
      } else {
        inventario = new InventarioCentro();
        inventario.id_centro = idCentroFinal;
        inventario.id_lote = loteGuardado.id_lote;
        inventario.stock_actual = dto.cantidad;
        inventario.estado = 'ACTIVO';
        inventario.stock_minimo_alerta = 10;
      }

      await queryRunner.manager.save(inventario);
      await queryRunner.commitTransaction();
      
      return { 
        message: 'Lote e inventario registrados con éxito en el Botiquín',
        id_lote: loteGuardado.id_lote,
        id_centro: idCentroFinal,
        stock_total: inventario.stock_actual,
      };

    } catch (error) {
      await queryRunner.rollbackTransaction();
      this.logger.error('Error en transacción de ingreso:', error.message);
      throw new BadRequestException('Error al registrar el lote. Verifique los datos e intente nuevamente.');
    } finally {
      await queryRunner.release();
    }
  }

  async realizarEgreso(idInventario: number, cantidad: number, centroId: number) {
    if (cantidad <= 0) {
      throw new BadRequestException('La cantidad a egresar debe ser mayor a 0');
    }

    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      const inventario = await queryRunner.manager.findOne(InventarioCentro, {
        where: { id_inventario: idInventario, id_centro: centroId },
        relations: ['lote'],
      });

      if (!inventario) {
        throw new NotFoundException('Inventario no encontrado para este centro');
      }

      if (inventario.estado === 'VENCIDO') {
        throw new BadRequestException('No se puede egresar un medicamento vencido');
      }

      if (inventario.stock_actual < cantidad) {
        throw new BadRequestException(
          `Stock insuficiente. Disponible: ${inventario.stock_actual}, solicitado: ${cantidad}`
        );
      }

      inventario.stock_actual -= cantidad;

      if (inventario.stock_actual <= 0) {
        inventario.estado = 'AGOTADO';
      }

      await queryRunner.manager.save(inventario);
      await queryRunner.commitTransaction();

      return {
        message: 'Egreso registrado correctamente',
        id_inventario: idInventario,
        cantidad_egresada: cantidad,
        stock_restante: inventario.stock_actual,
      };
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw error;
    } finally {
      await queryRunner.release();
    }
  }

  async findOne(id: number, centroId?: number) {
    const where: any = { id_lote: id };
    if (centroId) {
      const inventarioCentros = await this.dataSource.getRepository(InventarioCentro).find({
        where: { id_centro: centroId },
        select: ['id_lote'],
      });
      if (inventarioCentros.length === 0) throw new NotFoundException(`Lote con ID ${id} no encontrado para este centro`);
      where.id_lote = In(inventarioCentros.map((i) => i.id_lote));
    }
    const lote = await this.dataSource.getRepository(Lote).findOne({
      where,
      relations: ['medicamento'],
    });
    if (!lote) throw new NotFoundException(`Lote con ID ${id} no encontrado para este centro`);
    return lote;
  }

  async actualizar(id: number, dto: UpdateLoteDto, centroId?: number) {
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      const where: any = { id_lote: id };
      if (centroId) {
        const inventarios = await queryRunner.manager.find(InventarioCentro, {
          where: { id_centro: centroId, id_lote: id },
        });
        if (inventarios.length === 0) {
          throw new NotFoundException('Lote no encontrado para este centro');
        }
      }
      const lote = await queryRunner.manager.findOne(Lote, { where: { id_lote: id } });
      if (!lote) throw new NotFoundException(`Lote con ID ${id} no encontrado`);

      if (dto.codigo_lote !== undefined) lote.codigo_lote = dto.codigo_lote;
      if (dto.fecha_vencimiento !== undefined) {
        const nuevaFecha = new Date(dto.fecha_vencimiento);
        const hoy = new Date();
        hoy.setHours(0, 0, 0, 0);
        if (nuevaFecha <= hoy) {
          throw new BadRequestException('La fecha de vencimiento debe ser futura');
        }
        lote.fecha_vencimiento = nuevaFecha;
      }
      if (dto.cantidad !== undefined) lote.cantidad = dto.cantidad;
      if (dto.id_medicamento !== undefined) lote.id_medicamento = dto.id_medicamento;

      await queryRunner.manager.save(lote);
      await queryRunner.commitTransaction();
      return lote;
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw error;
    } finally {
      await queryRunner.release();
    }
  }

  async eliminar(id: number, centroId?: number) {
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      const where: any = { id_lote: id };
      if (centroId) {
        where.id_centro = centroId;
      }
      const inventarios = await queryRunner.manager.find(InventarioCentro, { where });
      if (inventarios.some((i) => i.stock_actual > 0)) {
        throw new BadRequestException('No se puede eliminar un lote que tiene stock disponible. Realice un egreso primero.');
      }

      const lote = await queryRunner.manager.findOne(Lote, { where: { id_lote: id } });
      if (!lote) throw new NotFoundException(`Lote con ID ${id} no encontrado`);

      if (inventarios.length > 0) {
        await queryRunner.manager.remove(inventarios);
      }

      await queryRunner.manager.remove(lote);
      await queryRunner.commitTransaction();

      return { message: 'Lote eliminado correctamente' };
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw error;
    } finally {
      await queryRunner.release();
    }
  }
}