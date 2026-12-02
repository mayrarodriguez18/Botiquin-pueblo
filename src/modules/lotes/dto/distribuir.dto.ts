import { IsInt, IsNotEmpty, IsArray, ArrayMinSize, Min, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';

export class DistribucionItemDto {
  @IsInt()
  @Min(1)
  id_inventario: number;

  @IsInt()
  @Min(1)
  cantidad: number;
}

export class DistribuirDto {
  @IsInt()
  @IsNotEmpty()
  id_centro_destino: number;

  @IsArray()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => DistribucionItemDto)
  items: DistribucionItemDto[];
}