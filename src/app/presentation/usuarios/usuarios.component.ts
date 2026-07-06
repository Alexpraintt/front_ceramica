import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatTableModule } from '@angular/material/table';
import { MatIconModule } from '@angular/material/icon';
import { MatDialogModule, MatDialog } from '@angular/material/dialog';
import { MatSnackBarModule } from '@angular/material/snack-bar';
import { MatButtonModule } from '@angular/material/button';
import { UsuarioRepository } from '../../infraestructure/repositories/usuario.repository';
import { NotificationService } from '../../core/services/notification.service';
import { Usuario } from '../../core/domain/usuario.model';
import { UsuarioModalComponent } from './usuario-modal.component';

@Component({
  selector: 'app-usuarios',
  standalone: true,
  imports: [CommonModule, MatTableModule, MatIconModule, MatDialogModule, MatSnackBarModule, MatButtonModule],
  templateUrl: './usuarios.component.html',
  styleUrls: ['./usuarios.component.css']
})
export class UsuariosComponent implements OnInit {
  private repo   = inject(UsuarioRepository);
  private dialog = inject(MatDialog);
  private notif  = inject(NotificationService);

  usuarios = signal<Usuario[]>([]);
  columnas = ['nombre', 'rol', 'estado', 'acciones'];

  ngOnInit() { this.cargar(); }
  cargar()   { this.repo.listar().subscribe(d => this.usuarios.set(d)); }

  iniciales(u: Usuario): string {
    const n = u.nombres?.[0] ?? '';
    const a = u.apellidos?.[0] ?? '';
    return (n + a).toUpperCase() || '?';
  }

  abrirModal() {
    const ref = this.dialog.open(UsuarioModalComponent, { width: '440px', data: null });
    ref.afterClosed().subscribe(res => { if (res) { this.notif.ok(res); this.cargar(); } });
  }

  eliminar(id: number) {
    if (!confirm('¿Eliminar este usuario?')) return;
    this.repo.eliminar(id).subscribe({
      next: () => { this.notif.ok('Usuario eliminado'); this.cargar(); },
      error: () => this.notif.error('No se pudo eliminar')
    });
  }
}
