import { Injectable } from '@angular/core';
import { CanActivate, ActivatedRouteSnapshot, RouterStateSnapshot, Router } from '@angular/router';
import { LoginServicio } from '../Servicios/LoginServicio';

@Injectable({
  providedIn: 'root'
})
export class AutorizacionRuta implements CanActivate {

  constructor(private LoginServicio: LoginServicio, private router: Router) {}

canActivate(
  next: ActivatedRouteSnapshot,
  state: RouterStateSnapshot
): boolean {
  if (this.LoginServicio.ObtenerUsuario()) {
    return true;
  }

  this.router.navigate(['/login'], { queryParams: { returnUrl: state.url } });
  return false;
}

}

@Injectable({
  providedIn: 'root'
})
export class SuperAdminGuard implements CanActivate {
  constructor(private loginServicio: LoginServicio, private router: Router) {}

  canActivate(): boolean {
    const usuario = this.loginServicio.ObtenerUsuario();
    if (usuario?.SuperAdmin === 1) {
      return true;
    }

    this.router.navigate([usuario ? '/nosotros' : '/login']);
    return false;
  }
}
