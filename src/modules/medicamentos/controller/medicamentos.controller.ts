import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
} from '@nestjs/common';
import { Auth } from '../../auth/decorators/auth.decorator';
import { ValidRoles } from '../../auth/interfaces';
import { MedicamentosService } from '../services/medicamentos.service';
import {
  CreateCategoriaDto,
  UpdateCategoriaDto,
  CreateMedicamentoDto,
  UpdateMedicamentoDto,
} from '../dto';

@Controller('medicamentos')
export class MedicamentosController {
  constructor(
    private readonly medicamentosService: MedicamentosService,
  ) {}

  @Post('categorias')
  @Auth(ValidRoles.ADMINGENERAL, ValidRoles.ADMINMEDICO)
  createCategoria(@Body() createCategoriaDto: CreateCategoriaDto) {
    return this.medicamentosService.createCategoria(createCategoriaDto);
  }

  @Get('categorias')
  @Auth(ValidRoles.ADMINGENERAL, ValidRoles.ADMINMEDICO)
  findAllCategorias() {
    return this.medicamentosService.findAllCategorias();
  }

  @Patch('categorias/:id')
  @Auth(ValidRoles.ADMINGENERAL, ValidRoles.ADMINMEDICO)
  updateCategoria(
    @Param('id') id: string,
    @Body() updateCategoriaDto: UpdateCategoriaDto,
  ) {
    return this.medicamentosService.updateCategoria(+id, updateCategoriaDto);
  }

  @Delete('categorias/:id')
  @Auth(ValidRoles.ADMINGENERAL, ValidRoles.ADMINMEDICO)
  removeCategoria(@Param('id') id: string) {
    return this.medicamentosService.removeCategoria(+id);
  }

  @Post()
  @Auth(ValidRoles.ADMINGENERAL, ValidRoles.ADMINMEDICO)
  createMedicamento(@Body() createMedicamentoDto: CreateMedicamentoDto) {
    return this.medicamentosService.createMedicamento(createMedicamentoDto);
  }

  @Get()
  @Auth(ValidRoles.ADMINGENERAL, ValidRoles.ADMINMEDICO)
  findAllMedicamentos(@Query('search') search?: string) {
    return this.medicamentosService.findAllMedicamentos(search);
  }

  @Get(':id')
  @Auth(ValidRoles.ADMINGENERAL, ValidRoles.ADMINMEDICO)
  findOneMedicamento(@Param('id') id: string) {
    return this.medicamentosService.findOneMedicamento(+id);
  }

  @Patch(':id')
  @Auth(ValidRoles.ADMINGENERAL, ValidRoles.ADMINMEDICO)
  updateMedicamento(
    @Param('id') id: string,
    @Body() updateMedicamentoDto: UpdateMedicamentoDto,
  ) {
    return this.medicamentosService.updateMedicamento(
      +id,
      updateMedicamentoDto,
    );
  }

  @Delete(':id')
  @Auth(ValidRoles.ADMINGENERAL, ValidRoles.ADMINMEDICO)
  removeMedicamento(@Param('id') id: string) {
    return this.medicamentosService.removeMedicamento(+id);
  }
}