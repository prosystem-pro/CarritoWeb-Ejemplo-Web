import { Injectable } from '@angular/core';
import { CanActivate, Router, ActivatedRouteSnapshot, RouterStateSnapshot } from '@angular/router';

@Injectable({
  providedIn: 'root'
})
export class LoginGuard implements CanActivate {

  constructor(private router: Router) {}

  canActivate(route: ActivatedRouteSnapshot, state: RouterStateSnapshot): boolean {
    const returnUrl = route.queryParamMap.get('returnUrl');
    const hasUnexpectedQueryParams = Object.keys(route.queryParams)
      .some((key) => key !== 'returnUrl');
    const hasUnsafeReturnUrl = returnUrl !== null &&
      (!returnUrl.startsWith('/') || returnUrl.startsWith('//'));

    if (hasUnexpectedQueryParams || hasUnsafeReturnUrl) {
      this.router.navigate(['/login']); // limpia la URL
      return false; // cancela navegación actual
    }

    return true; // permite acceso normal si no hay parámetros
  }
}