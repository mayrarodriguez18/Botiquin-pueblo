// src/modules/lotes/dto/ingreso-lote.dto.ts
import { IsInt, IsString, IsNotEmpty, IsDateString } from 'class-validator';

export class IngresoLoteDto {
  @IsInt()
  id_medicamento: number;

  @IsString()
  @IsNotEmpty()
  codigo_lote: string;

  @IsDateString()
  fecha_vencimiento: string;

  @IsInt()
  cantidad: number; 
}