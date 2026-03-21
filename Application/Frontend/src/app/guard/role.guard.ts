import { inject } from '@angular/core';
import { Router, CanActivateFn, ActivatedRouteSnapshot } from '@angular/router';
import { AuthService } from '../pages/service/auth.service';

export const roleGuard: CanActivateFn = (route: ActivatedRouteSnapshot) => {
    const authService = inject(AuthService);
    const router = inject(Router);

    const expectedRoles = route.data['roles'] as Array<string>;

    if (authService.isLoggedIn() && authService.hasRole(expectedRoles)) {
        return true;
    }

    router.navigate(['/auth/access']); // Redirect to Access Denied
    return false;
};
