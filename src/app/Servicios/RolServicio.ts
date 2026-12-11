import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Entorno } from '../Entornos/Entorno';

export interface RolRespuesta<T> {
  success?: boolean;
  message?: string;
  data?: T;
}

export interface RolDatos {
  CodigoRol: number;
  NombreRol: string;
  Estatus: number;
}

export type PaqueteRol = 'Propietario' | 'Administrador';

export interface RolGuardar {
  NombreRol: string;
  Estatus: number;
  NombresRecurso?: PaqueteRol[];
}

@Injectable({
  providedIn: 'root'
})
export class RolServicio {
  private readonly Url = `${Entorno.ApiUrl}rol`;

  constructor(private http: HttpClient) {}

  Listado(): Observable<RolRespuesta<unknown>> {
    return this.http.get<RolRespuesta<unknown>>(`${this.Url}/listado`);
  }

  Crear(datos: RolGuardar): Observable<RolRespuesta<unknown>> {
    return this.http.post<RolRespuesta<unknown>>(`${this.Url}/crear`, datos);
  }

  Editar(codigoRol: number, datos: RolGuardar): Observable<RolRespuesta<unknown>> {
    return this.http.put<RolRespuesta<unknown>>(`${this.Url}/editar/${codigoRol}`, datos);
  }

  Eliminar(codigoRol: number): Observable<RolRespuesta<unknown>> {
    return this.http.delete<RolRespuesta<unknown>>(`${this.Url}/eliminar/${codigoRol}`);
  }
}
