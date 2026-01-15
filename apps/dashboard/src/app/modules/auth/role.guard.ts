// src/app/modules/auth/role.guard.ts
import { Injectable } from '@angular/core';
import { CanActivate, Router } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { Role } from '../../../../../../libs/data/src/enums/role.enum';

@Injectable({ providedIn: 'root' })
export class RoleGuard implements CanActivate {
  constructor(private auth: AuthService, private router: Router) {}

  canActivate(): boolean {
    const user = this.auth.getCurrentUser();

    // Check if user is logged in and has the Owner role
    if (this.auth.isLoggedIn() && user?.roles.includes(Role.OWNER)) {
      return true;
    }

    // Redirect to tasks if not an Owner
    this.router.navigate(['/tasks']);
    return false;
  }
}
