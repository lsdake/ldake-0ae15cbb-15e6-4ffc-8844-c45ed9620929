import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Task } from '../models/task.model';
import { Audit } from '../models/audit.model'; // create this model

@Injectable({ providedIn: 'root' })
export class TasksService {
  private apiUrl = 'http://localhost:3000/tasks';

  constructor(private http: HttpClient) {}

  getAll(): Observable<Task[]> {
    return this.http.get<Task[]>(this.apiUrl);
  }

  create(task: Partial<Task>): Observable<Task> {
    return this.http.post<Task>(this.apiUrl, task);
  }

  update(id: string, task: Partial<Task>): Observable<Task> {
    return this.http.put<Task>(`${this.apiUrl}/${id}`, task);
  }

  delete(id: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }

  updateTaskOrder(tasks: Task[]): Observable<void> {
    return this.http.put<void>(
      `${this.apiUrl}/reorder`,
      tasks.map((t, index) => ({ id: t.id, order: index }))
    );
  }

  getAuditLog(): Observable<Audit[]> {
    return this.http.get<Audit[]>(`${this.apiUrl}/audit-log`);
  }
}
