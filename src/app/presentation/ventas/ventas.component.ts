import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatTableModule } from '@angular/material/table';
import { MatIconModule } from '@angular/material/icon';
import { MatDialogModule, MatDialog } from '@angular/material/dialog';
import { MatSnackBarModule } from '@angular/material/snack-bar';
import { MatButtonModule } from '@angular/material/button';
import { MatTooltipModule } from '@angular/material/tooltip';
import { VentaRepository } from '../../infraestructure/repositories/venta.repository';
import { NotificationService } from '../../core/services/notification.service';
import { Venta, EstadoVenta } from '../../core/domain/venta.model';
import { NuevaVentaComponent } from './nueva-venta/nueva-venta.component';
import { DetalleVentaDialogComponent } from './detalle-venta-dialog/detalle-venta-dialog.component';

@Component({
  selector: 'app-ventas',
  standalone: true,
  imports: [CommonModule, MatTableModule, MatIconModule, MatDialogModule, MatSnackBarModule, MatButtonModule, MatTooltipModule],
  templateUrl: './ventas.component.html',
  styleUrls: ['./ventas.component.css']
})
export class VentasComponent implements OnInit {
  private repo   = inject(VentaRepository);
  private dialog = inject(MatDialog);
  private notif  = inject(NotificationService);

  ventas   = signal<Venta[]>([]);
  columnas = ['id', 'fecha', 'cliente', 'usuario', 'subtotal', 'igv', 'total', 'estado', 'acciones'];

  readonly estadoLabels: Record<string, string> = {
    PENDIENTE: 'Pendiente', PAGADA: 'Pagada', ANULADA: 'Anulada'
  };
  readonly estadoClases: Record<string, string> = {
    PENDIENTE: 'estado-pendiente', PAGADA: 'estado-pagada', ANULADA: 'estado-anulada'
  };

  ngOnInit() { this.cargar(); }
  cargar()   { this.repo.listar().subscribe(d => this.ventas.set(d)); }

  nuevaVenta() {
    const ref = this.dialog.open(NuevaVentaComponent, {
      width: '900px',
      maxWidth: '98vw',
      disableClose: true
    });
    ref.afterClosed().subscribe(res => { if (res) { this.notif.ok(res); this.cargar(); } });
  }

  verDetalle(venta: Venta) {
    this.dialog.open(DetalleVentaDialogComponent, {
      width: '680px',
      data: venta
    });
  }

  cambiarEstado(venta: Venta, estado: EstadoVenta) {
    const actualizada: Venta = { ...venta, estado, cliente: venta.cliente, usuario: venta.usuario };
    this.repo.actualizar(venta.idVenta!, actualizada).subscribe({
      next: () => { this.notif.ok(`Venta marcada como ${this.estadoLabels[estado]}`); this.cargar(); },
      error: () => this.notif.error('No se pudo actualizar el estado')
    });
  }

  eliminar(id: number) {
    if (!confirm('¿Eliminar esta venta? También se eliminarán sus detalles.')) return;
    this.repo.eliminar(id).subscribe({
      next: () => { this.notif.ok('Venta eliminada'); this.cargar(); },
      error: () => this.notif.error('No se pudo eliminar')
    });
  }

  totalVentas(): number {
    return this.ventas().reduce((acc, v) => acc + Number(v.total), 0);
  }

  ventasPorEstado(estado: string): number {
    return this.ventas().filter(v => v.estado === estado).length;
  }
}
