import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Entorno } from '../Entornos/Entorno';

@Injectable({
  providedIn: 'root'
})
export class LoginServicio {
  private Url = Entorno.ApiUrl;

  constructor(private http: HttpClient) { }

  Login(NombreUsuario: string, Clave: string): Observable<any> {
    const Datos = { NombreUsuario, Clave };
    const url = `${this.Url}login`;

    return new Observable(observer => {
      this.http.post<any>(url, Datos, { withCredentials: true }).subscribe({
        next: (Respuesta: any) => {
          if (Respuesta?.data?.usuario) {
            this.GuardarUsuario(Respuesta.data.usuario);
          } else {
            this.EliminarUsuario();
          }
          observer.next(Respuesta);
          observer.complete();
        },
        error: (Error) => observer.error(Error)
      });
    });
  }

  Logout(): Observable<any> {
    return this.http.post(`${this.Url}login/logout`, {}, { withCredentials: true });
  }

  GuardarUsuario(usuario: any): void {
    localStorage.setItem('authUsuario', JSON.stringify(usuario));
  }

  ObtenerUsuario(): any | null {
    const usuario = localStorage.getItem('authUsuario');
    return usuario ? JSON.parse(usuario) : null;
  }

  EliminarUsuario(): void {
    localStorage.removeItem('authUsuario');
  }

}
