import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Like } from 'typeorm';
import { Categoria } from '../../categorias/entities/categoria.entity';
import { Medicamento } from './entities/medicamento.entity';
import { CreateCategoriaDto, UpdateCategoriaDto } from './dto';
import { CreateMedicamentoDto, UpdateMedicamentoDto } from './dto';

@Injectable()
export class MedicamentosService {
  constructor(
    @InjectRepository(Categoria)
    private readonly categoriaRepository: Repository<Categoria>,
    @InjectRepository(Medicamento)
    private readonly medicamentoRepository: Repository<Medicamento>,
  ) {}

  
  async createCategoria(createCategoriaDto: CreateCategoriaDto): Promise<Categoria> {
    const categoria = this.categoriaRepository.create(createCategoriaDto);
    return this.categoriaRepository.save(categoria);
  }

  async findAllCategorias(): Promise<Categoria[]> {
    return this.categoriaRepository.find();
  }

  async findOneCategoria(id: number): Promise<Categoria> {
   const categoria = await this.categoriaRepository.findOne({ where: { id: id } });
    if (!categoria) throw new NotFoundException(`Categoria with id ${id} not found`);
    return categoria;
  }

  async updateCategoria(id: number, updateCategoriaDto: UpdateCategoriaDto): Promise<Categoria> {
    const categoria = await this.findOneCategoria(id);
    Object.assign(categoria, updateCategoriaDto);
    return this.categoriaRepository.save(categoria);
  }

  async removeCategoria(id: number): Promise<void> {
    const categoria = await this.findOneCategoria(id);
    await this.categoriaRepository.remove(categoria);
  }

  // CRUD para Medicamentos
  async createMedicamento(createMedicamentoDto: CreateMedicamentoDto): Promise<Medicamento> {
    const medicamento = this.medicamentoRepository.create({
      ...createMedicamentoDto,
      categoria: { id: createMedicamentoDto.id_categoria } as any,
    });
    return this.medicamentoRepository.save(medicamento);
  }

  async findAllMedicamentos(search?: string): Promise<Medicamento[]> {
    const where = search
      ? [
          { nombre: Like(`%${search}%`) },
          { componenteActivo: Like(`%${search}%`) },
        ]
      : {};
    return this.medicamentoRepository.find({
      where,
      relations: ['categoria'],
    });
  }

  async findOneMedicamento(id: number): Promise<Medicamento> {
    const medicamento = await this.medicamentoRepository.findOne({
      where: { id_medicamento: id },
      relations: ['categoria'],
    });
    if (!medicamento) throw new NotFoundException(`Medicamento with id ${id} not found`);
    return medicamento;
  }

  async updateMedicamento(id: number, updateMedicamentoDto: UpdateMedicamentoDto): Promise<Medicamento> {
    const medicamento = await this.findOneMedicamento(id);
    if (updateMedicamentoDto.id_categoria) {
      medicamento.categoria = { id_categoria: updateMedicamentoDto.id_categoria } as any;
    }
    Object.assign(medicamento, updateMedicamentoDto);
    return this.medicamentoRepository.save(medicamento);
  }

  async removeMedicamento(id: number): Promise<void> {
    const medicamento = await this.findOneMedicamento(id);
    await this.medicamentoRepository.remove(medicamento);
  }
}