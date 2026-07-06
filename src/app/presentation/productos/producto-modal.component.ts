import { Component, Inject, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatDialogRef, MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatSelectModule } from '@angular/material/select';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { ProductoRepository } from '../../infraestructure/repositories/producto.repository';
import { CategoriaRepository } from '../../infraestructure/repositories/categoria.repository';
import { Producto } from '../../core/domain/producto.model';
import { Categoria } from '../../core/domain/categoria.model';

@Component({
  selector: 'app-producto-modal',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, MatDialogModule, MatFormFieldModule, MatInputModule, MatButtonModule, MatSelectModule, MatSlideToggleModule],
  template: `
    <h2 mat-dialog-title class="modal-title">{{ data ? 'Editar' : 'Nuevo' }} Producto</h2>
    <mat-dialog-content>
      <form [formGroup]="form" class="modal-form">
        <div class="form-row">
          <mat-form-field appearance="outline" class="half">
            <mat-label>Código</mat-label>
            <input matInput formControlName="codigo" placeholder="PROD-001">
          </mat-form-field>
          <mat-form-field appearance="outline" class="half">
            <mat-label>Categoría</mat-label>
            <mat-select formControlName="categoriaId">
              @for (c of categorias; track c.idCategoria) {
                <mat-option [value]="c.idCategoria">{{ c.nombre }}</mat-option>
              }
            </mat-select>
          </mat-form-field>
        </div>
        <mat-form-field appearance="outline" class="full">
          <mat-label>Nombre</mat-label>
          <input matInput formControlName="nombre">
        </mat-form-field>
        <mat-form-field appearance="outline" class="full">
          <mat-label>Descripción</mat-label>
          <textarea matInput formControlName="descripcion" rows="2"></textarea>
        </mat-form-field>
        <div class="form-row">
          <mat-form-field appearance="outline" class="third">
            <mat-label>Precio Venta</mat-label>
            <span matPrefix>S/ </span>
            <input matInput type="number" formControlName="precioVenta" min="0">
          </mat-form-field>
          <mat-form-field appearance="outline" class="third">
            <mat-label>Stock Actual</mat-label>
            <input matInput type="number" formControlName="stockActual" min="0">
          </mat-form-field>
          <mat-form-field appearance="outline" class="third">
            <mat-label>Stock Mínimo</mat-label>
            <input matInput type="number" formControlName="stockMinimo" min="0">
          </mat-form-field>
        </div>
        <mat-slide-toggle formControlName="estado" color="primary">Estado Activo</mat-slide-toggle>
      </form>
    </mat-dialog-content>
    <mat-dialog-actions align="end">
      <button mat-button mat-dialog-close>Cancelar</button>
      <button mat-raised-button class="btn-save" [disabled]="form.invalid || saving" (click)="guardar()">
        {{ saving ? 'Guardando...' : 'Guardar' }}
      </button>
    </mat-dialog-actions>
  `,
  styles: [`
    .modal-title { color:#004b87; font-weight:700; margin-bottom:4px; }
    .modal-form  { display:flex; flex-direction:column; gap:4px; padding-top:8px; min-width:420px; }
    .form-row    { display:flex; gap:12px; }
    .full  { width:100%; }
    .half  { flex:1; }
    .third { flex:1; }
    .btn-save { background-color:#ff6b00 !important; color:#fff !important; }
  `]
})
export class ProductoModalComponent implements OnInit {
  private fb   = inject(FormBuilder);
  private repo  = inject(ProductoRepository);
  private catRepo = inject(CategoriaRepository);

  categorias: Categoria[] = [];
  saving = false;
  form: FormGroup;

  constructor(
    public dialogRef: MatDialogRef<ProductoModalComponent>,
    @Inject(MAT_DIALOG_DATA) public data: Producto | null
  ) {
    this.form = this.fb.group({
      codigo:      ['', Validators.required],
      categoriaId: [null],
      nombre:      ['', Validators.required],
      descripcion: [''],
      precioVenta: [0, [Validators.required, Validators.min(0)]],
      stockActual: [0],
      stockMinimo: [0],
      estado:      [true]
    });
  }

  ngOnInit() {
    this.catRepo.listar().subscribe(cats => this.categorias = cats);
    if (this.data) {
      this.form.patchValue({
        ...this.data,
        categoriaId: this.data.categoria?.idCategoria ?? null
      });
    }
  }

  guardar() {
    if (this.form.invalid) return;
    this.saving = true;
    const { categoriaId, ...rest } = this.form.value;
    const producto: Producto = {
      ...rest,
      categoria: categoriaId ? { idCategoria: categoriaId } as any : undefined
    };

    const op = this.data
      ? this.repo.actualizar(this.data.idProducto!, producto)
      : this.repo.guardar(producto);

    op.subscribe({
      next: () => { this.dialogRef.close(this.data ? 'Producto actualizado' : 'Producto creado'); },
      error: () => { this.saving = false; }
    });
  }
}
