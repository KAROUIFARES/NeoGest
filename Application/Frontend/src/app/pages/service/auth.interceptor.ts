import { HttpInterceptorFn, HttpErrorResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import { AuthService } from './auth.service';

/**
 * Intercepteur fonctionnel pour attacher le token JWT aux requêtes sortantes.
 * Gère aussi la déconnexion automatique en cas de réponse 401.
 */
export const authInterceptor: HttpInterceptorFn = (req, next) => {
    const authService = inject(AuthService);
    const router = inject(Router);
    const token = authService.getToken();

    // Attacher systématiquement la clé API NeoGest et optionnellement le token JWT
    const apiAndAuthReq = req.clone({
        setHeaders: {
            'X-Api-Key': 'NeoGest_Secret_Key_2026',
            ...(token ? { Authorization: `Bearer ${token}` } : {})
        }
    });

    return next(apiAndAuthReq).pipe(
        catchError((error: HttpErrorResponse) => {
            if (error.status === 401) {
                // Token expiré ou invalide → nettoyage et redirection vers le login
                localStorage.removeItem('access_token');
                localStorage.removeItem('refresh_token');
                localStorage.removeItem('user_data');
                router.navigate(['/auth/login']);
            }
            return throwError(() => error);
        })
    );
};
