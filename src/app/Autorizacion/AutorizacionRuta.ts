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
  const tokenValido = this.LoginServicio.ValidarToken();

  if (tokenValido) {
    return true;
  } else {
    console.warn('❌ Token inválido, eliminando token y redirigiendo al login');
    this.LoginServicio.EliminarToken();
    setTimeout(() => {
      this.router.navigate(['/login']);
    }, 0);
    return false;
  }
}

}

@Injectable({
  providedIn: 'root'
})
export class SuperAdminGuard implements CanActivate {
  constructor(private loginServicio: LoginServicio, private router: Router) {}

  canActivate(): boolean {
    const tokenValido = this.loginServicio.ValidarToken();
    const usuario = this.loginServicio.ObtenerUsuario();
    if (tokenValido && usuario?.SuperAdmin === 1) {
      return true;
    }

    this.router.navigate([tokenValido ? '/nosotros' : '/login']);
    return false;
  }
}
