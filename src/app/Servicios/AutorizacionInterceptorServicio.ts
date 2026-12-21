import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { LoginServicio } from './LoginServicio';
import { catchError } from 'rxjs';
import { throwError } from 'rxjs';
import { Router } from '@angular/router';
import { Entorno } from '../Entornos/Entorno';

export const AutorizacionInterceptor: HttpInterceptorFn = (Solicitud, Siguiente) => {
  const Servicio = inject(LoginServicio);
  const router = inject(Router);

  const apiUrl = new URL(Entorno.ApiUrl, window.location.origin);
  const requestUrl = new URL(Solicitud.url, window.location.origin);
  const apiPath = apiUrl.pathname.endsWith('/') ? apiUrl.pathname : `${apiUrl.pathname}/`;
  const esApiPropia = requestUrl.origin === apiUrl.origin &&
    requestUrl.pathname.startsWith(apiPath);

  if (!esApiPropia) {
    return Siguiente(Solicitud);
  }

  const endpoint = requestUrl.pathname.slice(apiPath.length);
  const esLoginOLogout = /^login(?:\/logout)?\/?$/i.test(endpoint);
  Solicitud = Solicitud.clone({ withCredentials: true });

  return Siguiente(Solicitud).pipe(
    catchError(Error => {
      if (Error.status === 401 && !esLoginOLogout) {
        Servicio.EliminarUsuario();
        router.navigate(['/login'], {
          queryParams: { returnUrl: router.url }
        });
      }
      return throwError(() => Error);
    })
  );
};
