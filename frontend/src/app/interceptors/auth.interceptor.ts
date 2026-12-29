import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, from, switchMap, throwError } from 'rxjs';
import { AuthService } from '../services/auth.service';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
    const auth = inject(AuthService);

    if (
        req.url.includes('/auth/register') ||
        req.url.includes('/protocol/openid-connect/token') ||
        req.url.includes('/protocol/openid-connect/logout') ||
        req.url.includes('router.project-osrm.org')
    ) {
        return next(req);
    }

    const token = auth.getAccessToken();
    const requestWithToken = token
        ? req.clone({ setHeaders: { Authorization: `Bearer ${token}` } })
        : req;

    return next(requestWithToken).pipe(
        catchError((err: HttpErrorResponse) => {
            if (err.status !== 401 || !token) {
                return throwError(() => err);
            }

            return from(auth.refreshAccessToken()).pipe(
                switchMap(refreshed => {
                    if (!refreshed) {
                        void auth.forceLogoutToLogin();
                        return throwError(() => err);
                    }
                    const newToken = auth.getAccessToken();
                    const retried = req.clone({
                        setHeaders: { Authorization: `Bearer ${newToken}` },
                    });
                    return next(retried);
                })
            );
        })
    );
};