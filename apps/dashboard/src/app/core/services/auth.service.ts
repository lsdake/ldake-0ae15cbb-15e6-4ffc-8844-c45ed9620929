// src/app/core/services/auth.service.ts
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { BehaviorSubject, tap } from 'rxjs';
import { User } from '../models/user.model';
import { Role } from '../../../../../../libs/data/src/enums/role.enum'; // adjust path if needed

@Injectable({ providedIn: 'root' })
export class AuthService {
  private apiUrl = 'http://localhost:3000/auth'; 
  private tokenKey = 'access_token';
  private currentUserSubject = new BehaviorSubject<User | null>(this.getUserFromToken());
  currentUser$ = this.currentUserSubject.asObservable();

  constructor(private http: HttpClient, private router: Router) {}

  login(username: string, password: string) {
    return this.http.post<{ access_token: string }>(`${this.apiUrl}/login`, { username, password })
      .pipe(
        tap(res => {
          localStorage.setItem(this.tokenKey, res.access_token);
          this.currentUserSubject.next(this.mapJwtToUser(res.access_token));
        })
      );
  }

  logout() {
    localStorage.removeItem(this.tokenKey);
    this.currentUserSubject.next(null);
    this.router.navigate(['/login']);
  }

  setToken(token: string) {
    localStorage.setItem(this.tokenKey, token);
    this.currentUserSubject.next(this.mapJwtToUser(token));
  }

  getToken(): string | null {
    return localStorage.getItem(this.tokenKey);
  }

  isLoggedIn(): boolean {
    const token = this.getToken();
    if (!token) return false;

    const payload = this.parseJwt(token);
    if (!payload || !payload.exp) return false;

    return Date.now() < payload.exp * 1000;
  }

  getCurrentUser(): User | null {
    return this.currentUserSubject.value;
  }

  // helpers

  private mapJwtToUser(token: string): User | null {
    const payload: any = this.parseJwt(token);
    if (!payload) return null;

    const roles: Role[] = (payload.roles || []).map((r: string) => {
      switch (r.toLowerCase()) {
        case 'owner': return Role.OWNER;
        case 'admin': return Role.ADMIN;
        case 'viewer': return Role.VIEWER;
        default: return null;
      }
    }).filter(Boolean) as Role[];

    return {
      id: payload.sub.toString(),
      username: payload.username,
      roles,
      organizationId: payload.organizationId || '',
    };
  }

  private parseJwt(token: string) {
    try {
      const payload = token.split('.')[1];
      return JSON.parse(atob(payload));
    } catch {
      return null;
    }
  }

  private getUserFromToken(): User | null {
    const token = this.getToken();
    return token ? this.mapJwtToUser(token) : null;
  }
}
