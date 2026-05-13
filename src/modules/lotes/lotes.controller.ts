import { Body, Controller, Post } from '@nestjs/common';
import { Auth } from '../auth/decorators/auth.decorator';
import { ValidRoles } from '../auth/interfaces';
import { IngresoLoteDto } from './dto';
import { LotesService } from './lotes.service';
import { GetCentroId } from '../auth/decorators';

@Controller('lotes')
export class LotesController {
  constructor(private readonly lotesService: LotesService) {}

@Post('ingreso')
async crear(
  @Body() dto: IngresoLoteDto, 
  @GetCentroId() centroId: number 
) {
  return this.lotesService.registrarIngreso(dto, centroId);
}
}