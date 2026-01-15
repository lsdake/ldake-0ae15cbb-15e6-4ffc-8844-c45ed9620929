import { RbacService } from './rbac.service';
import { Role } from 'data';
import { Permission } from 'data';

describe('RbacService', () => {
  let rbacService: RbacService;

  beforeEach(() => {
    rbacService = new RbacService();
  });

  describe('hasPermission', () => {
    it('should allow OWNER to create tasks', () => {
      expect(rbacService.hasPermission(Role.OWNER, Permission.CREATE_TASK)).toBe(true);
    });

    it('should allow ADMIN to create tasks', () => {
      expect(rbacService.hasPermission(Role.ADMIN, Permission.CREATE_TASK)).toBe(true);
    });

    it('should not allow VIEWER to create tasks', () => {
      expect(rbacService.hasPermission(Role.VIEWER, Permission.CREATE_TASK)).toBe(false);
    });

    it('should allow all roles to read tasks', () => {
      expect(rbacService.hasPermission(Role.OWNER, Permission.READ_TASK)).toBe(true);
      expect(rbacService.hasPermission(Role.ADMIN, Permission.READ_TASK)).toBe(true);
      expect(rbacService.hasPermission(Role.VIEWER, Permission.READ_TASK)).toBe(true);
    });

    it('should only allow OWNER to delete tasks', () => {
      expect(rbacService.hasPermission(Role.OWNER, Permission.DELETE_TASK)).toBe(true);
      expect(rbacService.hasPermission(Role.ADMIN, Permission.DELETE_TASK)).toBe(false);
      expect(rbacService.hasPermission(Role.VIEWER, Permission.DELETE_TASK)).toBe(false);
    });

    it('should allow OWNER and ADMIN to view audit logs', () => {
      expect(rbacService.hasPermission(Role.OWNER, Permission.VIEW_AUDIT_LOG)).toBe(true);
      expect(rbacService.hasPermission(Role.ADMIN, Permission.VIEW_AUDIT_LOG)).toBe(true);
      expect(rbacService.hasPermission(Role.VIEWER, Permission.VIEW_AUDIT_LOG)).toBe(false);
    });

    it('should handle unknown permissions gracefully', () => {
      const unknownPermission = 'UNKNOWN_PERMISSION' as any;
      expect(rbacService.hasPermission(Role.OWNER, unknownPermission)).toBe(false);
      expect(rbacService.hasPermission(Role.ADMIN, unknownPermission)).toBe(false);
      expect(rbacService.hasPermission(Role.VIEWER, unknownPermission)).toBe(false);
    });
  });
});
