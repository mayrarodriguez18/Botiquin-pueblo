import {
  IsString,
  MinLength,
  MaxLength,
  IsOptional,
  IsInt,
  IsBoolean,
  ValidateIf,
  IsDefined,
} from 'class-validator';

export class CreateUserDto {
  @IsString()
  @MinLength(3)
  nombreCompleto: string;

  @IsString()
  @MinLength(3)
  @MaxLength(50)
  username: string;

  @IsString()
  @MinLength(8)
  password: string;

  @IsOptional()
  @IsBoolean()
  estado?: boolean;

  @IsInt()
  id_rol: number;

  @ValidateIf((o: CreateUserDto) => o.id_rol === 3)
  @IsDefined({ message: 'id_centro es obligatorio para admin_centro' })
  @IsInt({ message: 'id_centro debe ser un entero válido' })
  id_centro?: number | null;
}