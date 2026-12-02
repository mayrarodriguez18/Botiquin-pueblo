import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { EntityManager, Repository } from 'typeorm';
import { MovimientoInventario } from '../entities/movimiento-inventario.entity';

export interface RegistroMovimiento {
  tipo: 'ENTRADA' | 'SALIDA';
  id_lote?: number | null;
  id_medicamento?: number | null;
  id_centro: number | null;
  id_centro_origen?: number | null;
  id_centro_destino?: number | null;
  id_inventario?: number | null;
  cantidad: number;
  id_usuario?: number | null;
  descripcion?: string;
}

@Injectable()
export class MovimientosService {
  constructor(
    @InjectRepository(MovimientoInventario)
    private readonly movimientoRepository: Repository<MovimientoInventario>,
  ) {}

  async crearConManager(manager: EntityManager, datos: RegistroMovimiento) {
    const movimiento = manager.create(MovimientoInventario, {
      tipo_movimiento: datos.tipo,
      id_lote: datos.id_lote ?? null,
      id_medicamento: datos.id_medicamento ?? null,
      id_centro: datos.id_centro,
      id_centro_origen: datos.id_centro_origen ?? null,
      id_centro_destino: datos.id_centro_destino ?? null,
      id_inventario: datos.id_inventario ?? null,
      cantidad: datos.cantidad,
      id_usuario: datos.id_usuario ?? null,
      descripcion: datos.descripcion ?? null,
    });
    return await manager.save(movimiento);
  }

  async findAll(opciones: { centroId?: number; tipo?: string; userRol?: string }) {
    const where: Record<string, any> = {};
    if (opciones.centroId && opciones.userRol !== 'ADMINGENERAL') {
      where.id_centro = opciones.centroId;
    }
    if (opciones.tipo) {
      where.tipo_movimiento = opciones.tipo.toUpperCase();
    }
    return await this.movimientoRepository.find({
      where,
      relations: [
        'medicamento',
        'lote',
        'centro',
        'centroOrigen',
        'centroDestino',
        'usuario',
      ],
      order: { fecha_movimiento: 'DESC' },
      take: 500,
    });
  }
}