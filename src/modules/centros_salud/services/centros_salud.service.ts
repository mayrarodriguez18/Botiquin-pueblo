import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { CentroSalud } from '../../auth/entities/centro-salud.entity';
import { CreateCentroSaludDto } from '../dto/create-centro-salud.dto';

@Injectable()
export class CentrosSaludService {
  constructor(
    @InjectRepository(CentroSalud)
    private readonly centroRepository: Repository<CentroSalud>,
  ) {}

  async create(createCentroSaludDto: CreateCentroSaludDto) {
    try {
      const centro = this.centroRepository.create({
        nombre: createCentroSaludDto.nombre,
        esHospitalCentral: createCentroSaludDto.es_hospital_central ?? false,
        direccion: createCentroSaludDto.direccion ?? undefined,
      });
      return await this.centroRepository.save(centro);
    } catch (error) {
      const dbErr = error as { code?: string };
      if (dbErr.code === '23505') {
        throw new BadRequestException('El centro de salud ya existe');
      }
      throw error;
    }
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