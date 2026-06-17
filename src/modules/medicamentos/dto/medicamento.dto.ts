import { PartialType } from '@nestjs/mapped-types';
import { IsString, IsNumber, MaxLength, IsOptional } from 'class-validator';

export class CreateMedicamentoDto {
  @IsString()
  @MaxLength(150)
  nombre: string;

  @IsString()
  @MaxLength(150)
  componente_activo: string;

  @IsString()
  @MaxLength(100)
  concentracion: string;

  @IsNumber()
  id_categoria: number;
}


export class UpdateMedicamentoDto extends PartialType(CreateMedicamentoDto) {}