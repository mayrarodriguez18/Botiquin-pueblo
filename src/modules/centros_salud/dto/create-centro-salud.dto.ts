import { IsString, IsBoolean, IsOptional, MinLength, MaxLength } from 'class-validator';

export class CreateCentroSaludDto {
  @IsString()
  @MinLength(3)
  @MaxLength(150)
  nombre: string;

  @IsBoolean()
  @IsOptional()
  es_hospital_central?: boolean;

  @IsString()
  @IsOptional()
  @MaxLength(255)
  direccion?: string;
}