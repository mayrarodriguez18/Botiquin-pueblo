import { Injectable, ForbiddenException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, LessThan, Between, In } from 'typeorm';
import { Lote } from '../../lotes/entities/lote.entity';
import { InventarioCentro } from '../../lotes/entities/inventario-centro.entity';

@Injectable()
export class ReportesService {
  constructor(
    @InjectRepository(Lote)
    private readonly loteRepository: Repository<Lote>,
    @InjectRepository(InventarioCentro)
    private readonly inventarioRepository: Repository<InventarioCentro>,
  ) {}

  async findProximosAVencer(dias: number = 30, centroId?: number) {
    const hoy = new Date();
    hoy.setHours(0, 0, 0, 0);
    const fechaLimite = new Date(hoy);
    fechaLimite.setDate(fechaLimite.getDate() + dias);

    const where: any = { fecha_vencimiento: Between(hoy, fechaLimite) };
    if (centroId) {
      const lotesConStock = await this.inventarioRepository.find({
        where: { id_centro: centroId },
        select: ['id_lote'],
      });
      if (lotesConStock.length === 0) return [];
      where.id_lote = In(lotesConStock.map((i) => i.id_lote));
    }

    return await this.loteRepository.find({
      where,
      relations: ['medicamento'],
      order: { fecha_vencimiento: 'ASC' },
    });
  }

  async findVencidos(centroId?: number) {
    const hoy = new Date();
    hoy.setHours(0, 0, 0, 0);

    const where: any = { fecha_vencimiento: LessThan(hoy) };
    if (centroId) {
      const lotesConStock = await this.inventarioRepository.find({
        where: { id_centro: centroId },
        select: ['id_lote'],
      });
      if (lotesConStock.length === 0) return [];
      where.id_lote = In(lotesConStock.map((i) => i.id_lote));
    }

    return await this.loteRepository.find({
      where,
      relations: ['medicamento'],
      order: { fecha_vencimiento: 'DESC' },
    });
  }

  async findStockGeneral(centroId?: number) {
    const where: any = {};
    if (centroId) {
      where.id_centro = centroId;
    }
    const inventario = await this.inventarioRepository.find({
      where,
      relations: ['lote', 'lote.medicamento', 'centro'],
    });

    const stockPorMedicamento: Record<number, { nombre: string; total: number; lotes: any[] }> = {};

    for (const item of inventario) {
      if (item.estado === 'VENCIDO') continue;
      const medId = item.lote?.medicamento?.id_medicamento;
      if (!medId) continue;
      const medName = item.lote.medicamento.nombre;
      if (!stockPorMedicamento[medId]) {
        stockPorMedicamento[medId] = { nombre: medName, total: 0, lotes: [] };
      }
      stockPorMedicamento[medId].total += item.stock_actual;
      stockPorMedicamento[medId].lotes.push({
        id_inventario: item.id_inventario,
        codigo_lote: item.lote.codigo_lote,
        fecha_vencimiento: item.lote.fecha_vencimiento,
        stock: item.stock_actual,
        centro: item.centro?.nombre || 'N/A',
      });
    }

    return Object.entries(stockPorMedicamento).map(([id, data]) => ({
      id_medicamento: Number(id),
      ...data,
    }));
  }

  async findStockPorCentro(idCentro: number) {
    const inventario = await this.inventarioRepository.find({
      where: { id_centro: idCentro },
      relations: ['lote', 'lote.medicamento', 'centro'],
    });

    return inventario.map((item) => ({
      id_inventario: item.id_inventario,
      codigo_lote: item.lote?.codigo_lote || 'N/A',
      medicamento: item.lote?.medicamento?.nombre || 'N/A',
      fecha_vencimiento: item.lote?.fecha_vencimiento,
      stock_actual: item.stock_actual,
      stock_minimo_alerta: item.stock_minimo_alerta,
    }));
  }

  async findResumen(centroId?: number) {
    const hoy = new Date();
    hoy.setHours(0, 0, 0, 0);
    const fechaLimite = new Date(hoy);
    fechaLimite.setDate(fechaLimite.getDate() + 30);

    const loteWhere: any = {};
    const invWhere: any = {};
    if (centroId) {
      invWhere.id_centro = centroId;
      const lotesConStock = await this.inventarioRepository.find({
        where: invWhere,
        select: ['id_lote'],
      });
      if (lotesConStock.length === 0) {
        return { totalLotes: 0, vencidos: 0, porVencer: 0, validos: 0, totalStock: 0 };
      }
      loteWhere.id_lote = In(lotesConStock.map((i) => i.id_lote));
    }

    const lotes = await this.loteRepository.find({ where: loteWhere, relations: ['medicamento'] });
    const inventario = await this.inventarioRepository.find({ where: invWhere, relations: ['lote', 'centro'] });

    const totalLotes = lotes.length;
    const vencidos = lotes.filter((l) => new Date(l.fecha_vencimiento) < hoy).length;
    const porVencer = lotes.filter(
      (l) => new Date(l.fecha_vencimiento) >= hoy && new Date(l.fecha_vencimiento) <= fechaLimite,
    ).length;
    const validos = lotes.filter((l) => new Date(l.fecha_vencimiento) > fechaLimite).length;
    const totalStock = inventario
      .filter((i) => i.estado !== 'VENCIDO')
      .reduce((sum, i) => sum + i.stock_actual, 0);

    return {
      totalLotes,
      vencidos,
      porVencer,
      validos,
      totalStock,
    };
  }
}