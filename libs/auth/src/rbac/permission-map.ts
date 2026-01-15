import { Permission, Role } from 'data';

export const PermissionMap: Record<Permission, Role[]> = {
  [Permission.CREATE_TASK]: [Role.OWNER, Role.ADMIN],
  [Permission.READ_TASK]: [Role.OWNER, Role.ADMIN, Role.VIEWER],
  [Permission.UPDATE_TASK]: [Role.OWNER, Role.ADMIN],
  [Permission.DELETE_TASK]: [Role.OWNER],
  [Permission.VIEW_AUDIT_LOG]: [Role.OWNER, Role.ADMIN],
};
