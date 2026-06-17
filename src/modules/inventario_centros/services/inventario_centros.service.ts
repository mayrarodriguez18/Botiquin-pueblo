import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { InventarioCentro } from '../../lotes/entities/inventario-centro.entity';
import { CreateInventarioDto } from '../dto/create-inventario.dto';

@Injectable()
export class InventarioCentrosService {
  constructor(
    @InjectRepository(InventarioCentro)
    private readonly inventarioRepository: Repository<InventarioCentro>,
  ) {}

  async create(createDto: CreateInventarioDto) {
    const nuevoInventario = this.inventarioRepository.create({
      stock_actual: createDto.stock_actual,
      stock_minimo_alerta: createDto.stock_minimo_alerta,
      estado: createDto.estado,
      id_centro: createDto.id_centro, 
      id_lote: createDto.id_lote,     
    });

    return await this.inventarioRepository.save(nuevoInventario);
  }

  async findAll(centroId?: number, userRol?: string) {
    const where: any = {};
    if (centroId && userRol !== 'ADMINGENERAL') {
      where.id_centro = centroId;
    }
    return await this.inventarioRepository.find({
      where,
      relations: ['centro', 'lote', 'lote.medicamento'], 
    });
  }

  async findByCentro(idCentro: number, centroIdFromToken?: number) {
    if (centroIdFromToken && idCentro !== centroIdFromToken) {
      throw new ForbiddenException('No tienes acceso a los datos de este centro');
    }
    const inventario = await this.inventarioRepository.find({
      where: { id_centro: idCentro },
      relations: ['lote', 'lote.medicamento'],
    });

    if (inventario.length === 0) {
      throw new NotFoundException(`No hay inventario para el centro con ID ${idCentro}`);
    }
    
    return inventario;
  }
}