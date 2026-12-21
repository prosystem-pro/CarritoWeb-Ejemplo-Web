import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Entorno } from '../Entornos/Entorno';
import { MenuPortada } from '../Modelos/MenuPortada';

@Injectable({
  providedIn: 'root'
})
export class MenuPortadaServicio {
  private Url = `${Entorno.ApiUrl}menuportada`;

  constructor(private http: HttpClient) { }

  Listado(): Observable<any> {
    return this.http.get(`${this.Url}/listado`);
  }

  Crear(Datos: MenuPortada): Observable<any> {
    return this.http.post(`${this.Url}/crear`, Datos);
  }

  ObtenerPorCodigo(Codigo: number): Observable<MenuPortada> {
    return this.http.get<MenuPortada>(`${this.Url}/${Codigo}`);
  }

  Editar(Datos: MenuPortada): Observable<any> {
    return this.http.put(`${this.Url}/editar/${Datos.CodigoMenuPortada}`, Datos);
  }

  Eliminar(Codigo: number): Observable<any> {
    return this.http.delete(`${this.Url}/eliminar/${Codigo}`);
  }

  CrearEditar(Datos: MenuPortada): Observable<any> {
    return this.http.post(`${this.Url}/creareditar`, Datos);
  }
  
  SubirImagen(formData: FormData): Observable<any> {
    return this.http.post(`${this.Url}/subir-imagen`, formData);
  }
}
