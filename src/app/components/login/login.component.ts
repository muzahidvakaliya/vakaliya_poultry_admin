import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="d-flex align-items-center justify-content-center" style="min-height: 100vh; padding: 16px;">
      <form class="bg-white rounded-4 shadow-sm p-4" style="width: 100%; max-width: 380px;" (ngSubmit)="submit()">
        <div class="d-flex align-items-center gap-2 mb-4">
          <div class="bg-primary text-white rounded-3 d-flex align-items-center justify-content-center" style="width: 40px; height: 40px;">
            <i class="bi bi-egg-fill fs-4"></i>
          </div>
          <div>
            <h6 class="fw-bold mb-0">VAKALIYA</h6>
            <small class="text-muted">Admin sign in</small>
          </div>
        </div>
        <div *ngIf="error" class="alert alert-danger py-2 small">{{ error }}</div>
        <label class="form-label small fw-semibold" for="username">Email, phone or user ID</label>
        <input id="username" name="username" class="form-control mb-3" [(ngModel)]="username" autocomplete="username" required>
        <label class="form-label small fw-semibold" for="password">Password</label>
        <input id="password" name="password" type="password" class="form-control mb-4" [(ngModel)]="password" autocomplete="current-password" required>
        <button type="submit" class="btn btn-primary w-100 rounded-pill" [disabled]="loading || !username || !password">
          {{ loading ? 'Signing in…' : 'Sign in' }}
        </button>
      </form>
    </div>
  `
})
export class LoginComponent {
  username = '';
  password = '';
  error = '';
  loading = false;

  constructor(private auth: AuthService, private router: Router) {
    if (auth.isLoggedIn()) this.router.navigate(['/dashboard']);
  }

  submit() {
    this.error = '';
    this.loading = true;
    this.auth.login(this.username.trim(), this.password).subscribe({
      next: () => {
        this.loading = false;
        this.router.navigate(['/dashboard']);
      },
      error: err => {
        this.loading = false;
        this.error = err.status === 403
          ? (err.error?.message || 'This account is deactivated.')
          : err.status === 0
            ? 'Cannot reach the server. Is the backend running on port 8080?'
            : 'Wrong username or password.';
      }
    });
  }
}
