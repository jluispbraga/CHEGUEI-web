import {inject} from '@angular/core';
import {HttpErrorResponse, HttpInterceptorFn} from '@angular/common/http';
import {Router} from '@angular/router';
import {catchError, throwError} from 'rxjs';
import {AuthService} from './auth.service';
import {BASE_URL} from '../enviroment';

/** Envia o token da sessão para a API e encerra a sessão local quando a API a rejeita (401). */
export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const auth = inject(AuthService);
  const router = inject(Router);
  const isApiRequest = req.url.startsWith(BASE_URL);
  const token = auth.token;

  const request = isApiRequest && token
    ? req.clone({setHeaders: {Authorization: `Token ${token}`}})
    : req;

  return next(request).pipe(
    catchError((error: HttpErrorResponse) => {
      if (isApiRequest && error.status === 401) {
        auth.clearSession();
        router.navigate(['/login']).then();
      }
      return throwError(() => error);
    })
  );
};
