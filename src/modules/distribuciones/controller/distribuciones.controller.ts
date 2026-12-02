import {
  Controller,
  Get,
  Patch,
  Body,
  Param,
  ParseIntPipe,
} from '@nestjs/common';
import { Auth } from '../../auth/decorators/auth.decorator';
import { GetCentroId } from '../../auth/decorators/get-centro-id.decorator';
import { GetUser } from '../../auth/decorators/get-user.decorator';
import { ValidRoles } from '../../auth/interfaces';
import { User } from '../../auth/entities/user.entity';
import { DistribucionesService } from '../services/distribuciones.service';
import { ResponderDistribucionDto } from '../dto/responder-distribucion.dto';

@Controller('distribuciones')
@Auth()
export class DistribucionesController {
  constructor(private readonly distribucionesService: DistribucionesService) {}

  @Get()
  findAll(@GetCentroId() centroId: number | null, @GetUser() user: User) {
    const esGeneral = user?.rol?.nombre_rol === ValidRoles.ADMINGENERAL;
    return this.distribucionesService.findAll(esGeneral ? undefined : centroId ?? undefined);
  }

  @Get(':id')
  findOne(
    @Param('id', ParseIntPipe) id: number,
    @GetCentroId() centroId: number | null,
    @GetUser() user: User,
  ) {
    const esGeneral = user?.rol?.nombre_rol === ValidRoles.ADMINGENERAL;
    return this.distribucionesService.findOne(id, centroId ?? undefined, esGeneral);
  }

  @Patch(':id/responder')
  @Auth(ValidRoles.ADMINMEDICO)
  responder(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: ResponderDistribucionDto,
    @GetUser() user: User,
  ) {
    return this.distribucionesService.responder(id, dto, user);
  }
}
