import { IsInt, IsString, IsDateString, IsNotEmpty, Min, MaxLength } from 'class-validator';

export class IngresoLoteDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(60)
  codigo_lote: string;

  @IsDateString()
  @IsNotEmpty()
  fecha_vencimiento: string;

  @IsInt()
  @Min(1)
  @IsNotEmpty()
  cantidad: number;

  @IsInt()
  @IsNotEmpty()
  id_medicamento: number;

  @IsInt()
  @IsNotEmpty()
  id_centro: number; 
}