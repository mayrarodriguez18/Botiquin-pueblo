import { Controller, Get, Param, Query, ParseIntPipe } from '@nestjs/common';
import { ReportesService } from '../services/reportes.service';
import { Auth } from '../../auth/decorators/auth.decorator';
import { GetCentroId } from '../../auth/decorators';
import { ValidRoles } from '../../auth/interfaces';

@Controller('reportes')
@Auth(ValidRoles.ADMINGENERAL, ValidRoles.ADMINCENTRO)
export class ReportesController {
  constructor(private readonly reportesService: ReportesService) {}

  @Get('resumen')
  getResumen(@GetCentroId() centroId: number | null) {
    return this.reportesService.findResumen(centroId ?? undefined);
  }

  @Get('proximos-a-vencer')
  getProximosAVencer(
    @Query('dias') dias?: string,
    @GetCentroId() centroId?: number | null,
  ) {
    return this.reportesService.findProximosAVencer(dias ? +dias : 30, centroId ?? undefined);
  }

  @Get('vencidos')
  getVencidos(@GetCentroId() centroId: number | null) {
    return this.reportesService.findVencidos(centroId ?? undefined);
  }

  @Get('stock-general')
  @Auth(ValidRoles.ADMINGENERAL)
  getStockGeneral(@GetCentroId() centroId: number | null) {
    return this.reportesService.findStockGeneral(centroId ?? undefined);
  }

  @Get('stock-por-centro/:id')
  getStockPorCentro(@Param('id', ParseIntPipe) id: number) {
    return this.reportesService.findStockPorCentro(id);
  }
}