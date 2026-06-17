import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { MedicamentosService } from '../services/medicamentos.service';
import { MedicamentosController } from '../controller/medicamentos.controller';
import { Categoria } from '../../categorias/entities/categoria.entity';
import { Medicamento } from '../entities/medicamento.entity';
import { AuthModule } from '../../auth/module/auth.module';

@Module({
    imports: [TypeOrmModule.forFeature([Categoria, Medicamento]), AuthModule],
    controllers: [MedicamentosController],
    providers: [MedicamentosService],
})
export class MedicamentosModule { }