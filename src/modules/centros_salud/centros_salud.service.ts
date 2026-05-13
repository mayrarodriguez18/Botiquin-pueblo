import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CentroSalud } from './entities/centro_salud.entity';
import { CreateCentroSaludDto } from './dto/create-centro-salud.dto';

@Injectable()
export class CentrosSaludService {
  constructor(
    @InjectRepository(CentroSalud)
    private readonly centroRepository: Repository<CentroSalud>,
  ) {}

  async create(createCentroSaludDto: CreateCentroSaludDto) {
    const centro = this.centroRepository.create(createCentroSaludDto);
    return await this.centroRepository.save(centro);
  }

  async findAll() {
    return await this.centroRepository.find();
  }

  async findOne(id: number) {
    const centro = await this.centroRepository.findOneBy({ id_centro: id });
    if (!centro) throw new NotFoundException(`Centro de salud con ID ${id} no encontrado`);
    return centro;
  }

  async remove(id: number) {
    const centro = await this.findOne(id);
    await this.centroRepository.remove(centro);
    return { message: 'Centro eliminado correctamente' };
  }
}