import { Controller, Get, Post, Body, Param, Delete, ParseIntPipe } from '@nestjs/common';
import { CentrosSaludService } from '../services/centros_salud.service';
import { CreateCentroSaludDto } from '../dto/create-centro-salud.dto';
import { Auth } from '../../auth/decorators/auth.decorator';
import { ValidRoles } from '../../auth/interfaces';

@Controller('centros-salud')
@Auth()
export class CentrosSaludController {
  constructor(private readonly centrosSaludService: CentrosSaludService) {}

  @Post()
  @Auth(ValidRoles.ADMINGENERAL, ValidRoles.ADMINMEDICO)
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
  @Auth(ValidRoles.ADMINGENERAL)
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.centrosSaludService.remove(id);
  }
}