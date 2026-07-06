import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatTableModule } from '@angular/material/table';
import { MatIconModule } from '@angular/material/icon';
import { MatDialogModule, MatDialog } from '@angular/material/dialog';
import { MatSnackBarModule } from '@angular/material/snack-bar';
import { MatButtonModule } from '@angular/material/button';
import { MateriaPrimaRepository } from '../../infraestructure/repositories/materia-prima.repository';
import { NotificationService } from '../../core/services/notification.service';
import { MateriaPrima } from '../../core/domain/materia-prima.model';
import { MateriaPrimaModalComponent } from './materia-prima-modal.component';

@Component({
  selector: 'app-materias-primas',
  standalone: true,
  imports: [CommonModule, MatTableModule, MatIconModule, MatDialogModule, MatSnackBarModule, MatButtonModule],
  templateUrl: './materias-primas.component.html',
  styleUrls: ['./materias-primas.component.css']
})
export class MateriasPrimasComponent implements OnInit {
  private repo   = inject(MateriaPrimaRepository);
  private dialog = inject(MatDialog);
  private notif  = inject(NotificationService);

  materias = signal<MateriaPrima[]>([]);
  columnas = ['codigo', 'nombre', 'stockActual', 'stockMinimo', 'estado', 'acciones'];

  ngOnInit() { this.cargar(); }
  cargar()   { this.repo.listar().subscribe(d => this.materias.set(d)); }

  abrirModal(m?: MateriaPrima) {
    const ref = this.dialog.open(MateriaPrimaModalComponent, { width: '420px', data: m ?? null });
    ref.afterClosed().subscribe(res => { if (res) { this.notif.ok(res); this.cargar(); } });
  }

  eliminar(id: number) {
    if (!confirm('¿Eliminar esta materia prima?')) return;
    this.repo.eliminar(id).subscribe({
      next: () => { this.notif.ok('Materia prima eliminada'); this.cargar(); },
      error: () => this.notif.error('No se pudo eliminar')
    });
  }
}
