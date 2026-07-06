import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatTableModule } from '@angular/material/table';
import { MatIconModule } from '@angular/material/icon';
import { MatDialogModule, MatDialog } from '@angular/material/dialog';
import { MatSnackBarModule } from '@angular/material/snack-bar';
import { MatButtonModule } from '@angular/material/button';
import { OrdenProduccionRepository } from '../../infraestructure/repositories/orden-produccion.repository';
import { NotificationService } from '../../core/services/notification.service';
import { OrdenProduccion } from '../../core/domain/orden-produccion.model';
import { OrdenModalComponent } from './orden-modal.component';

@Component({
  selector: 'app-ordenes-produccion',
  standalone: true,
  imports: [CommonModule, MatTableModule, MatIconModule, MatDialogModule, MatSnackBarModule, MatButtonModule],
  templateUrl: './ordenes-produccion.component.html',
  styleUrls: ['./ordenes-produccion.component.css']
})
export class OrdenesProduccionComponent implements OnInit {
  private repo   = inject(OrdenProduccionRepository);
  private dialog = inject(MatDialog);
  private notif  = inject(NotificationService);

  ordenes  = signal<OrdenProduccion[]>([]);
  columnas = ['codigo', 'fechaInicio', 'fechaFin', 'estado', 'observacion', 'acciones'];

  readonly estadoColors: Record<string, string> = {
    PENDIENTE:   'estado-pendiente',
    EN_PROCESO:  'estado-proceso',
    FINALIZADA:  'estado-finalizada',
    CANCELADA:   'estado-cancelada'
  };

  readonly estadoLabels: Record<string, string> = {
    PENDIENTE:  'Pendiente',
    EN_PROCESO: 'En Proceso',
    FINALIZADA: 'Finalizada',
    CANCELADA:  'Cancelada'
  };

  ngOnInit() { this.cargar(); }
  cargar()   { this.repo.listar().subscribe(d => this.ordenes.set(d)); }

  abrirModal(o?: OrdenProduccion) {
    const ref = this.dialog.open(OrdenModalComponent, { width: '460px', data: o ?? null });
    ref.afterClosed().subscribe(res => { if (res) { this.notif.ok(res); this.cargar(); } });
  }

  eliminar(id: number) {
    if (!confirm('¿Eliminar esta orden?')) return;
    this.repo.eliminar(id).subscribe({
      next: () => { this.notif.ok('Orden eliminada'); this.cargar(); },
      error: () => this.notif.error('No se pudo eliminar')
    });
  }
}
