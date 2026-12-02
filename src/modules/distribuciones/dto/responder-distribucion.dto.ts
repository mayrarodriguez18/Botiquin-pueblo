import {
  IsArray,
  IsIn,
  IsInt,
  IsOptional,
  IsString,
  ArrayMinSize,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';

export class ResponderItemDto {
  @IsInt()
  id_item_distribucion: number;

  @IsIn(['ACEPTADO', 'RECHAZADO'])
  estado: string;

  @IsOptional()
  @IsIn(['MEDICAMENTO', 'CANTIDAD', 'OTRO'])
  motivo_rechazo?: string;

  @IsOptional()
  @IsString()
  observacion?: string;
}

export class ResponderDistribucionDto {
  @IsArray()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => ResponderItemDto)
  items: ResponderItemDto[];

  @IsOptional()
  @IsString()
  observacion?: string;
}
