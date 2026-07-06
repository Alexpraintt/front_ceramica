import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatTableModule } from '@angular/material/table';
import { MatIconModule } from '@angular/material/icon';
import { MatDialogModule, MatDialog } from '@angular/material/dialog';
import { MatSnackBarModule } from '@angular/material/snack-bar';
import { MatButtonModule } from '@angular/material/button';
import { RolRepository } from '../../infraestructure/repositories/rol.repository';
import { NotificationService } from '../../core/services/notification.service';
import { Rol } from '../../core/domain/rol.model';
import { RolModalComponent } from './rol-modal.component';

@Component({
  selector: 'app-roles',
  standalone: true,
  imports: [CommonModule, MatTableModule, MatIconModule, MatDialogModule, MatSnackBarModule, MatButtonModule],
  templateUrl: './roles.component.html',
  styleUrls: ['./roles.component.css']
})
export class RolesComponent implements OnInit {
  private repo   = inject(RolRepository);
  private dialog = inject(MatDialog);
  private notif  = inject(NotificationService);

  roles    = signal<Rol[]>([]);
  columnas = ['nombre', 'descripcion', 'estado', 'acciones'];

  ngOnInit() { this.cargar(); }
  cargar()   { this.repo.listar().subscribe(d => this.roles.set(d)); }

  abrirModal(rol?: Rol) {
    const ref = this.dialog.open(RolModalComponent, { width: '420px', data: rol ?? null });
    ref.afterClosed().subscribe(res => { if (res) { this.notif.ok(res); this.cargar(); } });
  }

  eliminar(id: number) {
    if (!confirm('¿Eliminar este rol?')) return;
    this.repo.eliminar(id).subscribe({
      next: () => { this.notif.ok('Rol eliminado'); this.cargar(); },
      error: () => this.notif.error('No se pudo eliminar. Puede tener usuarios asignados.')
    });
  }
}
