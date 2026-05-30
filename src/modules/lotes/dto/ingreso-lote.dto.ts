import { IsNumber, IsString, IsNotEmpty } from 'class-validator';

export class IngresoLoteDto {
  @IsString()
  @IsNotEmpty()
  codigo_lote: string;

  @IsString()
  @IsNotEmpty()
  fecha_vencimiento: string;

  @IsNumber()
  @IsNotEmpty()
  cantidad: number;

  @IsNumber()
  @IsNotEmpty()
  id_medicamento: number;

  // AGREGA ESTO:
  @IsNumber()
  @IsNotEmpty()
  id_centro: number; 
}