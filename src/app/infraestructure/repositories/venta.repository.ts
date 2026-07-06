import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Venta } from '../../core/domain/venta.model';
import { DetalleVenta } from '../../core/domain/detalle-venta.model';

@Injectable({ providedIn: 'root' })
export class VentaRepository {
  private http = inject(HttpClient);
  private urlVentas   = `${environment.apiUrl}/ventas`;
  private urlDetalles = `${environment.apiUrl}/detalles-venta`;

  // Ventas
  listar(): Observable<Venta[]>                              { return this.http.get<Venta[]>(this.urlVentas); }
  obtener(id: number): Observable<Venta>                     { return this.http.get<Venta>(`${this.urlVentas}/${id}`); }
  guardar(v: Venta): Observable<Venta>                       { return this.http.post<Venta>(this.urlVentas, v); }
  actualizar(id: number, v: Venta): Observable<Venta>        { return this.http.put<Venta>(`${this.urlVentas}/${id}`, v); }
  eliminar(id: number): Observable<void>                     { return this.http.delete<void>(`${this.urlVentas}/${id}`); }

  // Detalles
  detallesPorVenta(idVenta: number): Observable<DetalleVenta[]> {
    return this.http.get<DetalleVenta[]>(`${this.urlDetalles}/venta/${idVenta}`);
  }
  guardarDetalle(d: DetalleVenta): Observable<DetalleVenta> {
    return this.http.post<DetalleVenta>(this.urlDetalles, d);
  }
  eliminarDetalle(id: number): Observable<void> {
    return this.http.delete<void>(`${this.urlDetalles}/${id}`);
  }
}
