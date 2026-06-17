import { Body, Controller, Post } from '@nestjs/common';
import { CentrosService } from './centros.service';
import { CreateCentroDto } from './dto/create-centro.dto';
import { Auth } from './decorators/auth.decorator';
import { ValidRoles } from './interfaces';

@Controller('auth/centros')
export class CentrosController {
  constructor(private readonly centrosService: CentrosService) {}

  @Post()
  @Auth(
    ValidRoles.ADMINGENERAL,
    ValidRoles.ADMINMEDICO,
  )
  create(@Body() createCentroDto: CreateCentroDto) {
    return this.centrosService.create(createCentroDto);
  }
}