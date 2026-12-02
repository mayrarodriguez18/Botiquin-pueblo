import { Controller, Get, Query } from '@nestjs/common';
import { MovimientosService } from '../services/movimientos.service';
import { Auth } from '../../auth/decorators/auth.decorator';
import { GetCentroId, GetUser } from '../../auth/decorators';
import { User } from '../../auth/entities/user.entity';

@Controller('movimientos')
@Auth()
export class MovimientosController {
  constructor(private readonly movimientosService: MovimientosService) {}

  @Get()
  findAll(
    @GetCentroId() centroId: number | null,
    @GetUser() user: User,
    @Query('tipo') tipo?: string,
    @Query('centroId') centroQuery?: string,
  ) {
    const centroFiltrado =
      user?.rol?.nombre_rol === 'ADMINGENERAL' && centroQuery
        ? Number(centroQuery)
        : centroId ?? undefined;
    return this.movimientosService.findAll({
      centroId: centroFiltrado,
      tipo,
      userRol: user?.rol?.nombre_rol,
    });
  }
}