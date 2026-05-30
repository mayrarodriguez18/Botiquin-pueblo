import { PartialType } from '@nestjs/mapped-types';
import { IsString, IsNumber, MaxLength } from 'class-validator';

export class CreateMedicamentoDto {
  @IsString()
  @MaxLength(50)
  codigo: string;

  @IsString()
  @MaxLength(150)
  nombre: string;

  @IsString()
  @MaxLength(150)
  componente_activo: string;

  @IsString()
  @MaxLength(100)
  concentracion: string; // Este campo es vital según el diagrama del maestro

  @IsNumber()
  id_categoria: number;
}

/**
 * UpdateMedicamentoDto: 
 * Esta clase hereda todas las validaciones de CreateMedicamentoDto 
 * pero hace que todos los campos sean opcionales (@IsOptional), 
 * lo cual es necesario para las peticiones PATCH.
 */
export class UpdateMedicamentoDto extends PartialType(CreateMedicamentoDto) {}