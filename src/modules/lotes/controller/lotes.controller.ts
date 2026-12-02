import { Body, Controller, Post, Get, Patch, Delete, Param, ParseIntPipe, BadRequestException } from '@nestjs/common';
import { IngresoLoteDto, UpdateLoteDto, DistribuirDto } from '../dto';
import { LotesService } from '../services/lotes.service';
import { GetCentroId, GetUser } from '../../auth/decorators';
import { Auth } from '../../auth/decorators/auth.decorator';
import { ValidRoles } from '../../auth/interfaces';
import { User } from '../../auth/entities/user.entity';
import { DistribucionesService } from '../../distribuciones/services/distribuciones.service';

@Controller('lotes')
@Auth()
export class LotesController {
  constructor(
    private readonly lotesService: LotesService,
    private readonly distribucionesService: DistribucionesService,
  ) {}

  @Get()
  async obtenerTodos(@GetCentroId() centroId: number | null) {
    return await this.lotesService.findAll(centroId ?? undefined);
  }

  @Get(':id')
  async obtenerUno(
    @Param('id', ParseIntPipe) id: number,
    @GetCentroId() centroId: number | null,
  ) {
    return await this.lotesService.findOne(id, centroId ?? undefined);
  }

  @Post('ingreso')
  async crear(
    @Body() dto: IngresoLoteDto,
    @GetCentroId() centroId: number | null,
    @GetUser() user: User,
  ) {
    const idCentroFinal = centroId ?? dto.id_centro;
    return this.lotesService.registrarIngreso(dto, idCentroFinal, user.id_user);
  }

  @Post('egreso/:idInventario')
  @Auth(ValidRoles.ADMINGENERAL, ValidRoles.ADMINMEDICO)
  async egreso(
    @Param('idInventario', ParseIntPipe) idInventario: number,
    @Body('cantidad', ParseIntPipe) cantidad: number,
    @GetCentroId() centroId: number | null,
    @GetUser() user: User,
  ) {
    if (!centroId) throw new BadRequestException('Centro de salud no identificado');
    return this.lotesService.realizarEgreso(idInventario, cantidad, centroId, user.id_user);
  }

  @Post('distribuir')
  @Auth(ValidRoles.ADMINGENERAL)
  async distribuir(
    @Body() dto: DistribuirDto,
    @GetUser() user: User,
  ) {
    return this.distribucionesService.crear(dto, user.id_user);
  }

  @Patch(':id')
  @Auth(ValidRoles.ADMINGENERAL, ValidRoles.ADMINMEDICO)
  async actualizar(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateLoteDto,
    @GetCentroId() centroId: number | null,
  ) {
    return this.lotesService.actualizar(id, dto, centroId ?? undefined);
  }

  @Delete(':id')
  @Auth(ValidRoles.ADMINGENERAL)
  async eliminar(
    @Param('id', ParseIntPipe) id: number,
    @GetCentroId() centroId: number | null,
  ) {
    return this.lotesService.eliminar(id, centroId ?? undefined);
  }
}