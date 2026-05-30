import { Body, Controller, Post, Get } from '@nestjs/common'; // 1. IMPORTANTE: Agregamos Get aquí
import { IngresoLoteDto } from './dto';
import { LotesService } from './lotes.service';
import { GetCentroId } from '../auth/decorators';

@Controller('lotes')
export class LotesController {
  constructor(private readonly lotesService: LotesService) {}

  // 2. Este es el método que tu frontend estaba buscando (GET /api/v1/lotes)
  @Get()
  async obtenerTodos() {
    return await this.lotesService.findAll();
  }

  @Post('ingreso')
  async crear(
    @Body() dto: IngresoLoteDto, 
    @GetCentroId() centroId: number 
  ) {
    return this.lotesService.registrarIngreso(dto, centroId);
  }
}