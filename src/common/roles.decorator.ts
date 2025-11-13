import { SetMetadata } from '@nestjs/common';
import { OrgRole } from './org-role.enum';

export const ROLES_KEY = 'org_roles';
export const Roles = (...roles: OrgRole[]) => SetMetadata(ROLES_KEY, roles);
