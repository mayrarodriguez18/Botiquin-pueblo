import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { InventarioCentro } from './entities/inventario_centro.entity';
import { CreateInventarioDto } from './dto/create-inventario.dto';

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

  async findAll() {
    return await this.inventarioRepository.find({
      relations: ['centro', 'lote', 'lote.medicamento'], 
    });
  }

  async findByCentro(idCentro: number) {
    const inventario = await this.inventarioRepository.find({
      where: { id_centro: idCentro },
      relations: ['lote', 'lote.medicamento'],
    });

    if (!inventario) throw new NotFoundException(`No hay inventario para el centro con ID ${idCentro}`);
    
    return inventario;
  }
}