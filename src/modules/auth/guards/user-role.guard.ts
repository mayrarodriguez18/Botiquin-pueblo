import {
  CanActivate,
  ExecutionContext,
  Injectable,
  ForbiddenException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { META_ROLES } from '../decorators/role-protected.decorator';
import { User } from '../entities/user.entity';

@Injectable()
export class UserRoleGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}
  canActivate(context: ExecutionContext): boolean {
    const requiredRoles = this.reflector.get<string[]>(
      META_ROLES,
      context.getHandler(),
    );
    if (!requiredRoles || requiredRoles.length === 0) return true;
    const request = context.switchToHttp().getRequest<{ user?: User }>();
    const user = request.user;
    if (!user) throw new ForbiddenException('Usuario no autenticado');
   const userRole = user.rol?.nombre_rol;
    if (!userRole) throw new ForbiddenException('Usuario sin rol asignado');
    if (requiredRoles.includes(userRole)) return true;
    throw new ForbiddenException(
      `Usuario ${user.nombre_completo} necesita uno de estos roles: ${requiredRoles.join(', ')}`
    );
  }
}
