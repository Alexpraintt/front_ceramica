import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Producto } from '../../core/domain/producto.model';

@Injectable({ providedIn: 'root' })
export class ProductoRepository {
  private http = inject(HttpClient);
  private url  = `${environment.apiUrl}/productos`;

  listar(): Observable<Producto[]>                              { return this.http.get<Producto[]>(this.url); }
  guardar(p: Producto): Observable<Producto>                    { return this.http.post<Producto>(this.url, p); }
  actualizar(id: number, p: Producto): Observable<Producto>    { return this.http.put<Producto>(`${this.url}/${id}`, p); }
  eliminar(id: number): Observable<void>                        { return this.http.delete<void>(`${this.url}/${id}`); }
}
