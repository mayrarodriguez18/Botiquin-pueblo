import { Controller, Get, Post, Body, Param, ParseIntPipe } from '@nestjs/common';
import { InventarioCentrosService } from './inventario_centros.service';
import { CreateInventarioDto } from './dto/create-inventario.dto';

@Controller('inventario-centros')
export class InventarioCentrosController {
  constructor(private readonly inventarioService: InventarioCentrosService) {}

  @Post()
  create(@Body() createDto: CreateInventarioDto) {
    return this.inventarioService.create(createDto);
  }

  @Get()
  findAll() {
    return this.inventarioService.findAll();
  }

  @Get('centro/:id')
  findByCentro(@Param('id', ParseIntPipe) id: number) {
    return this.inventarioService.findByCentro(id);
  }
}