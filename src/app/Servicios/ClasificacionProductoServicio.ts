import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Entorno } from '../Entornos/Entorno';
import { ClasificacionProducto } from '../Modelos/ClasificacionProducto';

@Injectable({
  providedIn: 'root'
})
export class ClasificacionProductoServicio {
  private Url = `${Entorno.ApiUrl}clasificacionproducto`;

  constructor(private http: HttpClient) { }

  // Listado(): Observable<any> {
  //   return this.http.get(`${this.Url}/listado`, { headers: this.obtenerHeaders() });
  // }
  Listado(): Observable<any> {
    return this.http.get(`${this.Url}/listado`);
  }
  Crear(Datos: ClasificacionProducto): Observable<any> {
    return this.http.post(`${this.Url}/crear`, Datos);
  }

  ObtenerPorCodigo(Codigo: number): Observable<any> {
    return this.http.get(`${this.Url}/${Codigo}`);
  }

  Editar(Datos: ClasificacionProducto): Observable<any> {
    return this.http.put(`${this.Url}/editar/${Datos.CodigoClasificacionProducto}`, Datos);
  }

  Eliminar(Codigo: number): Observable<any> {
    return this.http.delete(`${this.Url}/eliminar/${Codigo}`);
  }

  CrearEditar(Datos: ClasificacionProducto): Observable<any> {
    return this.http.post(`${this.Url}/creareditar`, Datos);
  }
  // Nuevo método para buscar clasificaciones
  BuscarClasificaciones(tipoBusqueda: number, valorBusqueda: string): Observable<any> {
    return this.http.get(`${this.Url}/buscar/${tipoBusqueda}/${valorBusqueda}`);
  }

  SubirImagen(formData: FormData): Observable<any> {
    return this.http.post(`${this.Url}/subir-imagen`, formData);
  }
}
