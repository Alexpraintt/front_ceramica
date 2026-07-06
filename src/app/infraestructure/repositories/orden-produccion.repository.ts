import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { OrdenProduccion } from '../../core/domain/orden-produccion.model';

@Injectable({ providedIn: 'root' })
export class OrdenProduccionRepository {
  private http = inject(HttpClient);
  private url = `${environment.apiUrl}/ordenes-produccion`;

  listar(): Observable<OrdenProduccion[]>                          { return this.http.get<OrdenProduccion[]>(this.url); }
  guardar(o: OrdenProduccion): Observable<OrdenProduccion>         { return this.http.post<OrdenProduccion>(this.url, o); }
  actualizar(id: number, o: OrdenProduccion): Observable<OrdenProduccion> { return this.http.put<OrdenProduccion>(`${this.url}/${id}`, o); }
  eliminar(id: number): Observable<void>                           { return this.http.delete<void>(`${this.url}/${id}`); }
}
