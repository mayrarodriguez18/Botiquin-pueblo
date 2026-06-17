import { Controller, Get, Post, Body, Param, ParseIntPipe, Req } from '@nestjs/common';
import { InventarioCentrosService } from '../services/inventario_centros.service';
import { CreateInventarioDto } from '../dto/create-inventario.dto';
import { Auth } from '../../auth/decorators/auth.decorator';
import { GetCentroId } from '../../auth/decorators';
import { ValidRoles } from '../../auth/interfaces';
import { User } from '../../auth/entities/user.entity';

@Controller('inventario-centros')
@Auth()
export class InventarioCentrosController {
  constructor(private readonly inventarioService: InventarioCentrosService) {}

  @Post()
  @Auth(ValidRoles.ADMINGENERAL, ValidRoles.ADMINMEDICO)
  create(@Body() createDto: CreateInventarioDto) {
    return this.inventarioService.create(createDto);
  }

  @Get()
  findAll(@GetCentroId() centroId: number | null, @Req() req: any) {
    const user = req.user as User;
    return this.inventarioService.findAll(centroId ?? undefined, user?.rol?.nombre_rol);
  }

  @Get('centro/:id')
  findByCentro(
    @Param('id', ParseIntPipe) id: number,
    @GetCentroId() centroId: number | null,
  ) {
    return this.inventarioService.findByCentro(id, centroId ?? undefined);
  }
}