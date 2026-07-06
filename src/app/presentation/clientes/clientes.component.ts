import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatTableModule } from '@angular/material/table';
import { MatIconModule } from '@angular/material/icon';
import { MatDialogModule, MatDialog } from '@angular/material/dialog';
import { MatSnackBarModule } from '@angular/material/snack-bar';
import { MatButtonModule } from '@angular/material/button';
import { ClienteRepository } from '../../infraestructure/repositories/cliente.repository';
import { NotificationService } from '../../core/services/notification.service';
import { Cliente } from '../../core/domain/cliente.model';
import { ClienteModalComponent } from './cliente-modal.component';

@Component({
  selector: 'app-clientes',
  standalone: true,
  imports: [CommonModule, MatTableModule, MatIconModule, MatDialogModule, MatSnackBarModule, MatButtonModule],
  templateUrl: './clientes.component.html',
  styleUrls: ['./clientes.component.css']
})
export class ClientesComponent implements OnInit {
  private repo   = inject(ClienteRepository);
  private dialog = inject(MatDialog);
  private notif  = inject(NotificationService);

  clientes = signal<Cliente[]>([]);
  columnas = ['tipo', 'documento', 'nombre', 'contacto', 'estado', 'acciones'];

  ngOnInit() { this.cargar(); }

  cargar() { this.repo.listar().subscribe(d => this.clientes.set(d)); }

  nombreCompleto(c: Cliente): string {
    return c.tipoCliente === 'EMPRESA'
      ? (c.razonSocial ?? '—')
      : `${c.nombres ?? ''} ${c.apellidos ?? ''}`.trim() || '—';
  }

  abrirModal(cliente?: Cliente) {
    const ref = this.dialog.open(ClienteModalComponent, { width: '500px', data: cliente ?? null });
    ref.afterClosed().subscribe(res => { if (res) { this.notif.ok(res); this.cargar(); } });
  }

  eliminar(id: number) {
    if (!confirm('¿Eliminar este cliente?')) return;
    this.repo.eliminar(id).subscribe({
      next: () => { this.notif.ok('Cliente eliminado'); this.cargar(); },
      error: () => this.notif.error('No se pudo eliminar')
    });
  }
}
