import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html'
})
export class LoginComponent implements OnInit {
  username = '';
  password = '';

  constructor(private auth: AuthService, private router: Router) {}

  ngOnInit(): void {
    // redirect to tasks if already logged in
    if (this.auth.isLoggedIn()) {
      this.router.navigate(['/tasks']);
    }
  }

  login() {
    this.auth.login(this.username, this.password).subscribe({
      next: () => this.router.navigate(['/tasks']),
      error: (err) => {
        console.error('LOGIN ERROR:', err);
        alert(err?.error?.message ?? 'Login failed');
      },
    });
  }
}
