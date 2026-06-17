import { IsInt, IsString, IsNotEmpty, Min, IsIn } from 'class-validator';

export class CreateInventarioDto {
  @IsInt()
  @Min(0)
  stock_actual: number;

  @IsInt()
  @Min(0)
  stock_minimo_alerta: number;

  @IsString()
  @IsNotEmpty()
  @IsIn(['ACTIVO', 'AGOTADO', 'VENCIDO', 'DISPONIBLE'])
  estado: string;

  @IsInt()
  id_centro: number;

  @IsInt()
  id_lote: number;
}