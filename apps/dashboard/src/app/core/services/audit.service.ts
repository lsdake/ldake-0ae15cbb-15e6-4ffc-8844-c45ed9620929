import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { AuthService } from './auth.service';

export interface Audit {
  id: string;
  action: string;
  details?: any;
  user: { id: string; username: string };
  timestamp: string; // ISO string
}

@Injectable({ providedIn: 'root' })
export class AuditService {
  private apiUrl = 'http://localhost:3000/audit';

  constructor(
    private http: HttpClient,
    private authService: AuthService
  ) {}

  getAll(): Observable<Audit[]> {
    const currentUser = this.authService.getCurrentUser();
    const organizationId = currentUser?.organizationId;

    // If user has an organization, filter by organization
    if (organizationId) {
      return this.http.get<Audit[]>(`${this.apiUrl}?organizationId=${organizationId}`);
    }

    // Fallback to all logs if no organization
    return this.http.get<Audit[]>(this.apiUrl);
  }
}
