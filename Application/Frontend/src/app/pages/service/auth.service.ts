import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { Router } from '@angular/router';

export interface LoginRequest {
    email: string;
    password: string;
}

export interface AuthResponse {
    accessToken: string;
    refreshToken: string;
    expiresAt: string;
    tokenType: string;
    user: any;
}

@Injectable({
    providedIn: 'root'
})
export class AuthService {
    private readonly API_URL = 'http://localhost:5219/neogest/api/user';
    private readonly ACCESS_TOKEN_KEY = 'access_token';
    private readonly REFRESH_TOKEN_KEY = 'refresh_token';
    private readonly USER_KEY = 'user_data';

    private http = inject(HttpClient);
    private router = inject(Router);

    login(credentials: LoginRequest): Observable<AuthResponse> {
        return this.http.post<AuthResponse>(`${this.API_URL}/login`, credentials).pipe(
            tap((res) => this.saveTokens(res))
        );
    }

    logout(): void {
        const refreshToken = localStorage.getItem(this.REFRESH_TOKEN_KEY);
        if (refreshToken) {
            this.http.post(`${this.API_URL}/logout`, { refreshToken }).subscribe({
                next: () => this.clearSession(),
                error: () => this.clearSession()
            });
        } else {
            this.clearSession();
        }
    }

    private clearSession(): void {
        localStorage.removeItem(this.ACCESS_TOKEN_KEY);
        localStorage.removeItem(this.REFRESH_TOKEN_KEY);
        localStorage.removeItem(this.USER_KEY);
        this.router.navigate(['/auth/login']);
    }

    private saveTokens(res: AuthResponse): void {
        localStorage.setItem(this.ACCESS_TOKEN_KEY, res.accessToken);
        localStorage.setItem(this.REFRESH_TOKEN_KEY, res.refreshToken);
        localStorage.setItem(this.USER_KEY, JSON.stringify(res.user));
    }

    isLoggedIn(): boolean {
        return !!localStorage.getItem(this.ACCESS_TOKEN_KEY);
    }

    getToken(): string | null {
        return localStorage.getItem(this.ACCESS_TOKEN_KEY);
    }

    getRole(): string | null {
        const user = localStorage.getItem(this.USER_KEY);
        return user ? JSON.parse(user).role : null;
    }

    hasRole(roles: string[]): boolean {
        const userRole = this.getRole();
        return roles.includes(userRole || '');
    }
}
