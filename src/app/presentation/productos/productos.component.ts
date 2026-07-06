import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatTableModule } from '@angular/material/table';
import { MatIconModule } from '@angular/material/icon';
import { MatDialogModule, MatDialog } from '@angular/material/dialog';
import { MatSnackBarModule } from '@angular/material/snack-bar';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { MatButtonModule } from '@angular/material/button';
import { ProductoRepository } from '../../infraestructure/repositories/producto.repository';
import { CategoriaRepository } from '../../infraestructure/repositories/categoria.repository';
import { NotificationService } from '../../core/services/notification.service';
import { Producto } from '../../core/domain/producto.model';
import { Categoria } from '../../core/domain/categoria.model';
import { ProductoModalComponent } from './producto-modal.component';

@Component({
  selector: 'app-productos',
  standalone: true,
  imports: [CommonModule, MatTableModule, MatIconModule, MatDialogModule, MatSnackBarModule, MatButtonModule],
  templateUrl: './productos.component.html',
  styleUrls: ['./productos.component.css']
})
export class ProductosComponent implements OnInit {
  private repo     = inject(ProductoRepository);
  private dialog   = inject(MatDialog);
  private notif    = inject(NotificationService);

  productos  = signal<Producto[]>([]);
  columnas   = ['codigo', 'nombre', 'categoria', 'precio', 'stock', 'estado', 'acciones'];

  ngOnInit() { this.cargar(); }

  cargar() {
    this.repo.listar().subscribe(data => this.productos.set(data));
  }

  abrirModal(producto?: Producto) {
    const ref = this.dialog.open(ProductoModalComponent, {
      width: '480px',
      data: producto ?? null
    });
    ref.afterClosed().subscribe(res => { if (res) { this.notif.ok(res); this.cargar(); } });
  }

  eliminar(id: number) {
    if (!confirm('¿Eliminar este producto?')) return;
    this.repo.eliminar(id).subscribe({
      next: () => { this.notif.ok('Producto eliminado'); this.cargar(); },
      error: () => this.notif.error('No se pudo eliminar')
    });
  }
}
