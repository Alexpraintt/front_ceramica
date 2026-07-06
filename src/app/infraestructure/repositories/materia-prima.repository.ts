import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { MateriaPrima } from '../../core/domain/materia-prima.model';

@Injectable({ providedIn: 'root' })
export class MateriaPrimaRepository {
  private http = inject(HttpClient);
  private url = `${environment.apiUrl}/materias-primas`;

  listar(): Observable<MateriaPrima[]>                             { return this.http.get<MateriaPrima[]>(this.url); }
  guardar(m: MateriaPrima): Observable<MateriaPrima>               { return this.http.post<MateriaPrima>(this.url, m); }
  actualizar(id: number, m: MateriaPrima): Observable<MateriaPrima> { return this.http.put<MateriaPrima>(`${this.url}/${id}`, m); }
  eliminar(id: number): Observable<void>                            { return this.http.delete<void>(`${this.url}/${id}`); }
}
