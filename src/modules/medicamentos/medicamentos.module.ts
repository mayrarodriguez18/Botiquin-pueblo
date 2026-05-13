import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { MedicamentosService } from './medicamentos.service';
import { MedicamentosController } from './medicamentos.controller';
import { Categoria } from '../../categorias/entities/categoria.entity';
import { Medicamento } from './entities/medicamento.entity';

@Module({
    imports: [TypeOrmModule.forFeature([Categoria, Medicamento])],
    controllers: [MedicamentosController],
    providers: [MedicamentosService],
})
export class MedicamentosModule { }