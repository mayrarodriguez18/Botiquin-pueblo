import { IsString, IsNumber, IsOptional, IsDateString, Min } from 'class-validator';

export class UpdateLoteDto {
  @IsString()
  @IsOptional()
  codigo_lote?: string;

  @IsDateString()
  @IsOptional()
  fecha_vencimiento?: string;

  @IsNumber()
  @Min(1)
  @IsOptional()
  cantidad?: number;

  @IsNumber()
  @IsOptional()
  id_medicamento?: number;
}
