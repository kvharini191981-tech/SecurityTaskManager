import {
  Injectable,
  CanActivate,
  ExecutionContext,
  ForbiddenException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { ROLES_KEY } from './roles.decorator';
import { OrgRole } from './org-role.enum';

@Injectable()
export class OrgRoleGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const requiredRoles =
      this.reflector.getAllAndOverride<OrgRole[]>(ROLES_KEY, [
        context.getHandler(),
        context.getClass(),
      ]) || [];

    if (!requiredRoles.length) return true;

    const request = context.switchToHttp().getRequest();
    const user = request.user;
    const orgId =
      request.params.orgId ||
      request.headers['x-org-id'] ||
      request.query.orgId;

    if (!orgId) {
      throw new ForbiddenException('Organization context required');
    }

    const membership = (user.memberships || []).find((m) => m.orgId === orgId);
    console.log("membership----", membership)
    if (!membership) {
      throw new ForbiddenException('Not a member of this organization');

    }

    if (!requiredRoles.includes(membership.role)) {
      throw new ForbiddenException('Insufficient role');
    }

    return true;
  }
}
