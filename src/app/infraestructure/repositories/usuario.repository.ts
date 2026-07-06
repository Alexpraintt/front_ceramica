import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Usuario } from '../../core/domain/usuario.model';

@Injectable({ providedIn: 'root' })
export class UsuarioRepository {
  private http = inject(HttpClient);
  private url = `${environment.apiUrl}/usuarios`;

  listar(): Observable<Usuario[]>                { return this.http.get<Usuario[]>(this.url); }
  guardar(u: Usuario): Observable<Usuario>       { return this.http.post<Usuario>(this.url, u); }
  eliminar(id: number): Observable<void>          { return this.http.delete<void>(`${this.url}/${id}`); }
}
