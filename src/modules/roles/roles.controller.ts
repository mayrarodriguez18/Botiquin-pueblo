import { Controller, Post, Body } from '@nestjs/common';
import { RolesService } from './roles.service';
import { Rol } from './entities/rol.entity';

@Controller('roles') // Esto hará que la ruta sea /api/v1/roles
export class RolesController {
  constructor(private readonly rolesService: RolesService) {}

  @Post()
  create(@Body() createRolDto: any) {
    return this.rolesService.create(createRolDto);
  }
}