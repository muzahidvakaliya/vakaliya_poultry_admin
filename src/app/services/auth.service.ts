import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { Observable, tap } from 'rxjs';
import { User } from '../models/models';
import { API_BASE_URL } from './api.service';

interface LoginResponse {
  token: string;
  user: User;
  message: string;
}

const TOKEN_KEY = 'vp_admin_token';
const USER_KEY = 'vp_admin_user';

/** Holds the JWT for the session. Storage can be unavailable (private mode), so every access is guarded. */
@Injectable({ providedIn: 'root' })
export class AuthService {
  private token: string | null = null;
  private user: User | null = null;

  constructor(private http: HttpClient, private router: Router) {
    try {
      this.token = sessionStorage.getItem(TOKEN_KEY);
      const raw = sessionStorage.getItem(USER_KEY);
      this.user = raw ? JSON.parse(raw) : null;
    } catch {
      this.token = null;
      this.user = null;
    }
  }

  get currentUser(): User | null {
    return this.user;
  }

  get accessToken(): string | null {
    return this.token;
  }

  isLoggedIn(): boolean {
    return !!this.token;
  }

  isAdmin(): boolean {
    return this.user?.role === 'ADMIN';
  }

  login(username: string, password: string): Observable<LoginResponse> {
    return this.http.post<LoginResponse>(`${API_BASE_URL}/users/login`, { username, password }).pipe(
      tap(res => {
        this.token = res.token;
        this.user = res.user;
        try {
          sessionStorage.setItem(TOKEN_KEY, res.token);
          sessionStorage.setItem(USER_KEY, JSON.stringify(res.user));
        } catch { /* session-only login still works in memory */ }
      })
    );
  }

  updateCachedUser(user: User) {
    this.user = user;
    try { sessionStorage.setItem(USER_KEY, JSON.stringify(user)); } catch { /* ignore */ }
  }

  logout() {
    this.token = null;
    this.user = null;
    try {
      sessionStorage.removeItem(TOKEN_KEY);
      sessionStorage.removeItem(USER_KEY);
    } catch { /* ignore */ }
    this.router.navigate(['/login']);
  }
}
