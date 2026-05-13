import { IsInt, IsString, IsNotEmpty, Min } from 'class-validator';

export class CreateInventarioDto {
  @IsInt()
  @Min(0)
  stock_actual: number;

  @IsInt()
  @Min(0)
  stock_minimo_alerta: number;

  @IsString()
  @IsNotEmpty()
  estado: string;

  @IsInt()
  id_centro: number;

  @IsInt()
  id_lote: number;
}