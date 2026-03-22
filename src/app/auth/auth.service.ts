import { Injectable, inject } from '@angular/core';
import { Router } from '@angular/router';
import * as bcrypt from 'bcryptjs';
import { environment } from '../../environments/environment';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly router = inject(Router);
  private readonly SESSION_KEY = 'ht_auth';
  private readonly USER_KEY = 'ht_user';

  isAuthenticated(): boolean {
    return sessionStorage.getItem(this.SESSION_KEY) === 'true';
  }

  getCurrentUser(): string | null {
    return sessionStorage.getItem(this.USER_KEY);
  }

  async login(username: string, password: string): Promise<boolean> {
    const user = environment.users.find(
      u => u.username.toLowerCase() === username.toLowerCase()
    );
    if (!user) return false;

    try {
      const match = await bcrypt.compare(password, user.hash);
      if (match) {
        sessionStorage.setItem(this.SESSION_KEY, 'true');
        sessionStorage.setItem(this.USER_KEY, username);
        return true;
      }
    } catch {
      return false;
    }
    return false;
  }

  logout(): void {
    sessionStorage.removeItem(this.SESSION_KEY);
    sessionStorage.removeItem(this.USER_KEY);
    this.router.navigate(['/login']);
  }
}
