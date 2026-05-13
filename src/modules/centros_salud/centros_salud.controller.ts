import { Controller, Get, Post, Body, Param, Delete, ParseIntPipe } from '@nestjs/common';
import { CentrosSaludService } from './centros_salud.service';
import { CreateCentroSaludDto } from './dto/create-centro-salud.dto';

@Controller('centros-salud')
export class CentrosSaludController {
  constructor(private readonly centrosSaludService: CentrosSaludService) {}

  @Post()
  create(@Body() createCentroSaludDto: CreateCentroSaludDto) {
    return this.centrosSaludService.create(createCentroSaludDto);
  }

  @Get()
  findAll() {
    return this.centrosSaludService.findAll();
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.centrosSaludService.findOne(id);
  }

  @Delete(':id')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.centrosSaludService.remove(id);
  }
}