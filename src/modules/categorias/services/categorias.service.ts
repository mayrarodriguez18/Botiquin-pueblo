import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Categoria } from '../entities/categoria.entity';

@Injectable()
export class CategoriasService {
  constructor(
    @InjectRepository(Categoria)
    private readonly categoriaRepository: Repository<Categoria>,
  ) {}

  async create(data: Partial<Categoria>): Promise<Categoria> {
    const nuevaCategoria = this.categoriaRepository.create(data);
    return await this.categoriaRepository.save(nuevaCategoria);
  }

  async findAll(): Promise<Categoria[]> {
    return await this.categoriaRepository.find({
      relations: ['medicamentos'],
    });
  }

  async findOne(id: number): Promise<Categoria> {
    const categoria = await this.categoriaRepository.findOne({
      where: { id_categoria: id },
      relations: ['medicamentos'],
    });
    if (!categoria) {
      throw new NotFoundException(`La categoría con ID ${id} no existe`);
    }
    return categoria;
  }

  async update(id: number, data: Partial<Categoria>): Promise<Categoria> {
    await this.categoriaRepository.update(id, data);
    return this.findOne(id);
  }

  async remove(id: number): Promise<void> {
    const categoria = await this.findOne(id);
    if (categoria.medicamentos && categoria.medicamentos.length > 0) {
      throw new BadRequestException(
        `No se puede eliminar la categoría porque tiene ${categoria.medicamentos.length} medicamento(s) asociado(s)`
      );
    }
    try {
      await this.categoriaRepository.remove(categoria);
    } catch (error) {
      throw new BadRequestException('Error al eliminar la categoría. Verifique que no tenga dependencias.');
    }
  }
}