import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Entorno } from '../Entornos/Entorno';
import { Carrusel } from '../Modelos/Carrusel';

@Injectable({
  providedIn: 'root'
})
export class CarruselServicio {
  private Url = `${Entorno.ApiUrl}carrusel`;

  constructor(private http: HttpClient) { }

  Listado(): Observable<any> {
    return this.http.get(`${this.Url}/listado`);
  }


  Crear(Datos: Carrusel): Observable<any> {
    return this.http.post(`${this.Url}/crear`, Datos);
  }

  // ObtenerPorCodigo(Codigo: number): Observable<Carrusel> {
  //   return this.http.get<Carrusel>(`${this.Url}/${Codigo}`, { headers: this.obtenerHeaders() });
  // }
  ObtenerPorCodigo(Codigo: number): Observable<any> {
    return this.http.get(`${this.Url}/${Codigo}`);
  }
  Editar(Datos: Carrusel): Observable<any> {
    return this.http.put(`${this.Url}/editar/${Datos.CodigoCarrusel}`, Datos);
  }

  Eliminar(Codigo: number): Observable<any> {
    return this.http.delete(`${this.Url}/eliminar/${Codigo}`);
  }

  CrearEditar(Datos: Carrusel): Observable<any> {
    return this.http.post(`${this.Url}/creareditar`, Datos);
  }
}