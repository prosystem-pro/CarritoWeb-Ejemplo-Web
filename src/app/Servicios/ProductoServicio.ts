import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Entorno } from '../Entornos/Entorno';
import { Producto } from '../Modelos/Producto';

@Injectable({
  providedIn: 'root'
})
export class ProductoServicio {
  private Url = `${Entorno.ApiUrl}producto`;

  constructor(private http: HttpClient) { }

  Listado(): Observable<any> {
    return this.http.get(`${this.Url}/listado`);
  }

  ListadoProductos(Codigo: number): Observable<any> {
    return this.http.get(`${this.Url}/listado/${Codigo}`);
  }

  Crear(Datos: Producto): Observable<any> {
    return this.http.post(`${this.Url}/crear`, Datos);
  }

  ObtenerPorCodigo(Codigo: number): Observable<Producto> {
    return this.http.get<Producto>(`${this.Url}/${Codigo}`);
  }

  Editar(Datos: Producto): Observable<any> {
    return this.http.put(`${this.Url}/editar/${Datos.CodigoProducto}`, Datos);
  }

  Eliminar(Codigo: number): Observable<any> {
    return this.http.delete(`${this.Url}/eliminar/${Codigo}`);
  }

  CrearEditar(Datos: Producto): Observable<any> {
    return this.http.post(`${this.Url}/creareditar`, Datos);
  }

  // Nuevo método para buscar productos
  BuscarProductos(tipoBusqueda: number, valorBusqueda: string): Observable<any> {
    return this.http.get(`${this.Url}/buscar/${tipoBusqueda}/${valorBusqueda}`);
  }
  SubirImagen(formData: FormData): Observable<any> {
    return this.http.post(`${this.Url}/subir-imagen`, formData);
  }
}
