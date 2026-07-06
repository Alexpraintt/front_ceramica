import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatSnackBarModule } from '@angular/material/snack-bar';
import { CategoriaRepository } from '../../../infraestructure/repositories/categoria.repository';
import { NotificationService } from '../../../core/services/notification.service';
import { Categoria } from '../../../core/domain/categoria.model';
import { CategoriaModalComponent } from './categoria-modal.component';

@Component({
  selector: 'app-categorias',
  standalone: true,
  imports: [CommonModule, MatTableModule, MatButtonModule, MatIconModule, MatDialogModule, MatSnackBarModule],
  templateUrl: './categorias.component.html',
  styleUrls: ['./categorias.component.css']
})
export class CategoriasComponent implements OnInit {
  private repository = inject(CategoriaRepository);
  private dialog     = inject(MatDialog);
  private notif      = inject(NotificationService);

  categorias = signal<Categoria[]>([]);
  columnas   = ['id', 'nombre', 'descripcion', 'estado', 'acciones'];

  ngOnInit() { this.cargar(); }

  cargar() {
    this.repository.listar().subscribe(data => this.categorias.set(data));
  }

  abrirModal(categoria?: Categoria) {
    const ref = this.dialog.open(CategoriaModalComponent, {
      width: '420px',
      data: categoria ?? null
    });
    ref.afterClosed().subscribe(res => {
      if (res) { this.notif.ok(res); this.cargar(); }
    });
  }

  eliminar(id: number) {
    if (!confirm('¿Eliminar esta categoría?')) return;
    this.repository.eliminar(id).subscribe({
      next: () => { this.notif.ok('Categoría eliminada'); this.cargar(); },
      error: () => this.notif.error('No se pudo eliminar')
    });
  }
}
