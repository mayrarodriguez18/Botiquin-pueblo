import { IsString, IsBoolean, IsOptional, MinLength } from 'class-validator';

export class CreateCentroSaludDto {
  @IsString()
  @MinLength(3)
  nombre: string;

  @IsBoolean()
  @IsOptional()
  es_hospital_regional?: boolean;

  @IsString()
  @IsOptional()
  direccion?: string;
}