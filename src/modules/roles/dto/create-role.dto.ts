import { IsString, IsNotEmpty, IsOptional } from 'class-validator';

export class CreateRoleDto {
  @IsString()
  @IsNotEmpty()
  readonly nombre_rol: string;

  @IsString()
  @IsOptional()
  readonly descripcion?: string;
}