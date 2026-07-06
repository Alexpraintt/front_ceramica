import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Rol } from '../../core/domain/rol.model';

@Injectable({ providedIn: 'root' })
export class RolRepository {
  private http = inject(HttpClient);
  private url  = `${environment.apiUrl}/roles`;

  listar(): Observable<Rol[]>                      { return this.http.get<Rol[]>(this.url); }
  guardar(r: Rol): Observable<Rol>                 { return this.http.post<Rol>(this.url, r); }
  eliminar(id: number): Observable<void>            { return this.http.delete<void>(`${this.url}/${id}`); }
}
