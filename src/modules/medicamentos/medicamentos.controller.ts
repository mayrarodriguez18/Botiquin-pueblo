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
import { Auth } from '../auth/decorators/auth.decorator';
// Importamos ValidRoles por si lo usas en otros lados, 
// pero aquí usaremos el string directo para asegurar que funcione YA.
import { ValidRoles } from '../auth/interfaces';
import { MedicamentosService } from './medicamentos.service';
import {
  CreateCategoriaDto,
  UpdateCategoriaDto,
  CreateMedicamentoDto,
  UpdateMedicamentoDto,
} from './dto';

@Controller('medicamentos')
export class MedicamentosController {
  constructor(private readonly medicamentosService: MedicamentosService) { }

  // --- CATEGORÍAS ---
  
  @Post('categorias')
  @Auth(ValidRoles.admin_sistema) // <--- Actualizado: Coincide con tu base de datos
  createCategoria(@Body() createCategoriaDto: CreateCategoriaDto) {
    return this.medicamentosService.createCategoria(createCategoriaDto);
  }

  @Get('categorias')
  findAllCategorias() {
    return this.medicamentosService.findAllCategorias();
  }

  @Get('categorias/:id')
  findOneCategoria(@Param('id') id: string) {
    return this.medicamentosService.findOneCategoria(+id);
  }

  @Patch('categorias/:id')
  @Auth(ValidRoles.admin_sistema) // <--- Protegido para que solo tú edites
  updateCategoria(
    @Param('id') id: string,
    @Body() updateCategoriaDto: UpdateCategoriaDto,
  ) {
    return this.medicamentosService.updateCategoria(+id, updateCategoriaDto);
  }

  @Delete('categorias/:id')
 @Auth(ValidRoles.admin_sistema) // <--- Protegido
  removeCategoria(@Param('id') id: string) {
    return this.medicamentosService.removeCategoria(+id);
  }

  // --- MEDICAMENTOS ---
  
  @Post()
  @Auth(ValidRoles.admin_sistema)// <--- Actualizado: Ahora Mayra podrá crear medicamentos
  createMedicamento(@Body() createMedicamentoDto: CreateMedicamentoDto) {
    return this.medicamentosService.createMedicamento(createMedicamentoDto);
  }

  @Get()
  findAllMedicamentos(@Query('search') search?: string) {
    return this.medicamentosService.findAllMedicamentos(search);
  }

  @Get(':id')
  findOneMedicamento(@Param('id') id: string) {
    return this.medicamentosService.findOneMedicamento(+id);
  }

  @Patch(':id')
  @Auth(ValidRoles.admin_sistema)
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
  @Auth(ValidRoles.admin_sistema)
  removeMedicamento(@Param('id') id: string) {
    return this.medicamentosService.removeMedicamento(+id);
  }
}