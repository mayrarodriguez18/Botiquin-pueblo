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
      ...createDto,
      centro: { id_centro: createDto.id_centro },
      lote: { id_lote: createDto.id_lote },
    });
    return await this.inventarioRepository.save(nuevoInventario);
  }

  async findAll() {
    return await this.inventarioRepository.find({
      relations: ['centro', 'lote'],
    });
  }

  async findByCentro(idCentro: number) {
    return await this.inventarioRepository.find({
      where: { centro: { id_centro: idCentro } },
      relations: ['lote'],
    });
  }
}