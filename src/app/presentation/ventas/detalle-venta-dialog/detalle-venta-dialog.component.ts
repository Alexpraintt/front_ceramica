import { Component, Inject, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatDialogRef, MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { MatTableModule } from '@angular/material/table';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatDividerModule } from '@angular/material/divider';
import { VentaRepository } from '../../../infraestructure/repositories/venta.repository';
import { Venta } from '../../../core/domain/venta.model';
import { DetalleVenta } from '../../../core/domain/detalle-venta.model';

@Component({
  selector: 'app-detalle-venta-dialog',
  standalone: true,
  imports: [CommonModule, MatDialogModule, MatTableModule, MatIconModule, MatButtonModule, MatDividerModule],
  templateUrl: './detalle-venta-dialog.component.html',
  styleUrls: ['./detalle-venta-dialog.component.css']
})
export class DetalleVentaDialogComponent implements OnInit {
  private repo = inject(VentaRepository);
  public dialogRef = inject(MatDialogRef<DetalleVentaDialogComponent>);

  detalles: DetalleVenta[] = [];
  cargando = true;
  columnas = ['producto', 'cantidad', 'precioUnitario', 'subtotal'];

  readonly estadoLabels: Record<string, string> = {
    PENDIENTE: 'Pendiente', PAGADA: 'Pagada', ANULADA: 'Anulada'
  };
  readonly estadoClases: Record<string, string> = {
    PENDIENTE: 'estado-pendiente', PAGADA: 'estado-pagada', ANULADA: 'estado-anulada'
  };

  constructor(@Inject(MAT_DIALOG_DATA) public venta: Venta) {}

  ngOnInit() {
    this.repo.detallesPorVenta(this.venta.idVenta!).subscribe({
      next: d => { this.detalles = d; this.cargando = false; },
      error: () => { this.cargando = false; }
    });
  }

  nombreCliente(): string {
    const c = this.venta.cliente;
    if (!c) return '—';
    return c.tipoCliente === 'EMPRESA'
      ? (c.razonSocial ?? c.documento ?? '—')
      : `${c.nombres ?? ''} ${c.apellidos ?? ''}`.trim() || '—';
  }
}
