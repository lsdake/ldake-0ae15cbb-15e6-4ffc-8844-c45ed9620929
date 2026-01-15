import { RoleHierarchy } from './role-hierarchy';
import { PermissionMap } from './permission-map';
import { Permission, Role } from 'data';

export class RbacService {
  hasPermission(role: Role, permission: Permission): boolean {
    const allowedRoles = PermissionMap[permission] ?? [];
    const inheritedRoles = RoleHierarchy[role] ?? [];
    return inheritedRoles.some(r => allowedRoles.includes(r));
  }
}
