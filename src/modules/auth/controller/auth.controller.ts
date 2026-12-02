import { Controller, Post, Body, Get, BadRequestException, ParseIntPipe, Param, Patch, Delete } from '@nestjs/common';
import { AuthService } from '../services/auth.service';
import { CreateUserDto } from '../dto/create-user.dto';
import { LoginUserDto } from '../dto/login-user.dto';
import { Auth } from '../decorators/auth.decorator';
import { GetUser } from '../decorators/get-user.decorator';
import { GetCentroId } from '../decorators/get-centro-id.decorator';
import { User } from '../entities/user.entity';
import { ValidRoles } from '../interfaces';
import { UpdateUserDto } from '../dto/update-user.dto';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) { }

  @Post('register')
  create(@Body() createUserDto: CreateUserDto) {
    return this.authService.create(createUserDto);
  }

  @Post('login')
  login(@Body() loginUserDto: LoginUserDto) {
    return this.authService.login(loginUserDto);
  }

  @Get('check-status')
  @Auth()
  checkAuthStatus(@GetUser() user: User) {
    return this.authService.checkAuthStatus(user);
  }

  @Get('mi-centro')
  @Auth()
  getMiCentro(@GetCentroId() centroId: number | null) {
    return { centroId };
  }

  @Get('usuarios')
  @Auth(ValidRoles.ADMINGENERAL)
  findAllUsers(
    @GetCentroId() centroId: number | null,
    @GetUser() user: User,
  ) {
    return this.authService.findAllUsers(centroId ?? undefined, user?.rol?.nombre_rol);
  }

  @Get('usuarios/:id')
  @Auth(ValidRoles.ADMINGENERAL)
  findOneUser(@Param('id', ParseIntPipe) id: number) {
    return this.authService.findOneUser(id);
  }

  @Patch('usuarios/:id')
  @Auth(ValidRoles.ADMINGENERAL)
  updateUser(@Param('id', ParseIntPipe) id: number, @Body() updateUserDto: UpdateUserDto) {
    return this.authService.updateUser(id, updateUserDto);
  }

  @Delete('usuarios/:id')
  @Auth(ValidRoles.ADMINGENERAL)
  removeUser(@Param('id', ParseIntPipe) id: number) {
    return this.authService.removeUser(id);
  }
}
