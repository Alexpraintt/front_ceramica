import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Cliente } from '../../core/domain/cliente.model';

@Injectable({ providedIn: 'root' })
export class ClienteRepository {
  private http = inject(HttpClient);
  private url = `${environment.apiUrl}/clientes`;

  listar(): Observable<Cliente[]>                        { return this.http.get<Cliente[]>(this.url); }
  guardar(c: Cliente): Observable<Cliente>               { return this.http.post<Cliente>(this.url, c); }
  actualizar(id: number, c: Cliente): Observable<Cliente> { return this.http.put<Cliente>(`${this.url}/${id}`, c); }
  eliminar(id: number): Observable<void>                  { return this.http.delete<void>(`${this.url}/${id}`); }
}
