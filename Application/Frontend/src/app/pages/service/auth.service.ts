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

import { API_BASE_URL } from '../../api-config';

@Injectable({
    providedIn: 'root'
})
export class AuthService {
    private readonly API_URL = `${API_BASE_URL}/neogest/api/user`;
    private readonly ACCESS_TOKEN_KEY = 'access_token';
    private readonly REFRESH_TOKEN_KEY = 'refresh_token';
    private readonly USER_KEY = 'user_data';

    private http = inject(HttpClient);
    private router = inject(Router);

    private sessionMonitor: any;

    constructor() {
        // Start monitor if already logged in on reload
        if(this.getToken()) {
            this.startSessionMonitor();
        }
    }

    login(credentials: LoginRequest): Observable<AuthResponse> {
        return this.http.post<AuthResponse>(`${this.API_URL}/login`, credentials).pipe(
            tap((res) => {
                this.saveTokens(res);
                this.startSessionMonitor();
            })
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
        if(this.sessionMonitor) clearInterval(this.sessionMonitor);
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
        const token = this.getToken();
        if (!token) return false;
        try {
            const payload = JSON.parse(atob(token.split('.')[1]));
            if (payload.exp * 1000 < Date.now()) {
                this.clearSession();
                return false;
            }
            return true;
        } catch(e) {
            this.clearSession();
            return false;
        }
    }

    startSessionMonitor(): void {
        if(this.sessionMonitor) clearInterval(this.sessionMonitor);
        
        // Vérifie toutes les 5 secondes l'expiration du JWT et la déconnexion RFID
        this.sessionMonitor = setInterval(() => {
            if (!this.isLoggedIn()) {
                if(this.sessionMonitor) clearInterval(this.sessionMonitor);
                return;
            }
            
            this.http.get<any>(`${this.API_URL}/me`).subscribe({
                next: (user) => {
                    // Si l'utilisateur badge pour sortir -> isClockedIn devient false
                    if (user && user.isClockedIn === false) {
                        this.logout();
                    }
                },
                error: (err) => {
                    if(err.status === 401) {
                        this.clearSession();
                    }
                }
            });
        }, 5000);
    }

    getToken(): string | null {
        return localStorage.getItem(this.ACCESS_TOKEN_KEY);
    }

    getRole(): string | null {
        const user = localStorage.getItem(this.USER_KEY);
        return user ? JSON.parse(user).role : null;
    }

    getUserName(): string | null {
        const user = localStorage.getItem(this.USER_KEY);
        return user ? JSON.parse(user).firstName : null;
    }

    hasRole(expectedRoles: string[]): boolean {
        const role = this.getRole();
        if (!role) return false;
        return expectedRoles.includes(role);
    }
}
