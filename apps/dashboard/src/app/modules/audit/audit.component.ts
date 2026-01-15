import { Component, OnInit } from '@angular/core';
import { AuditService } from '../../core/services/audit.service';
import { Audit } from '../../core/models/audit.model';

@Component({
  selector: 'app-audit',
  templateUrl: './audit.component.html',
  styleUrl: '../../../styles.css',
})
export class AuditComponent implements OnInit {
  logs: Audit[] = [];
  loading = true;
  error: string | null = null;

  constructor(private auditService: AuditService) {}

  ngOnInit(): void {
    this.loadAuditLogs();
  }

  loadAuditLogs(): void {
    this.loading = true;
    this.error = null;
    this.auditService.getAll().subscribe({
        next: (data: Audit[]) => {

        // make sure it doesnt display the user's password
        // (TODO: refactor the code so the backend doesnt fetch the user's password at all for better security)
        this.logs = data.map(log => ({
            ...log,
            user: {
            id: log.user.id,
            username: log.user.username
            },
        }));

        this.loading = false;
        },
        error: (err) => {
        console.error('Error fetching audit logs', err);
        this.error = 'Failed to load audit logs';
        this.loading = false;
        },
    });
  }


  // new helper function
  getLogsAsString(): string {
    return JSON.stringify(this.logs, null, 2); // pretty print
  }
}
