import { Component, Inject, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatDialogRef, MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { MateriaPrimaRepository } from '../../infraestructure/repositories/materia-prima.repository';
import { MateriaPrima } from '../../core/domain/materia-prima.model';

@Component({
  selector: 'app-materia-prima-modal',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, MatDialogModule, MatFormFieldModule, MatInputModule, MatButtonModule, MatSlideToggleModule],
  template: `
    <h2 mat-dialog-title class="modal-title">{{ data ? 'Editar' : 'Nueva' }} Materia Prima</h2>
    <mat-dialog-content>
      <form [formGroup]="form" class="modal-form">
        <div class="form-row">
          <mat-form-field appearance="outline" class="half">
            <mat-label>Código</mat-label>
            <input matInput formControlName="codigo" placeholder="MP-001">
          </mat-form-field>
          <mat-form-field appearance="outline" class="half">
            <mat-label>Nombre</mat-label>
            <input matInput formControlName="nombre">
          </mat-form-field>
        </div>
        <div class="form-row">
          <mat-form-field appearance="outline" class="half">
            <mat-label>Stock Actual</mat-label>
            <input matInput type="number" formControlName="stockActual" min="0">
          </mat-form-field>
          <mat-form-field appearance="outline" class="half">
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
    .modal-title { color:#004b87; font-weight:700; }
    .modal-form  { display:flex; flex-direction:column; gap:4px; padding-top:8px; min-width:380px; }
    .form-row { display:flex; gap:12px; }
    .half { flex:1; }
    .btn-save { background-color:#ff6b00 !important; color:#fff !important; }
  `]
})
export class MateriaPrimaModalComponent implements OnInit {
  private fb   = inject(FormBuilder);
  private repo = inject(MateriaPrimaRepository);
  saving = false;
  form: FormGroup;

  constructor(
    public dialogRef: MatDialogRef<MateriaPrimaModalComponent>,
    @Inject(MAT_DIALOG_DATA) public data: MateriaPrima | null
  ) {
    this.form = this.fb.group({
      codigo:      ['', Validators.required],
      nombre:      ['', Validators.required],
      stockActual: [0],
      stockMinimo: [0],
      estado:      [true]
    });
  }

  ngOnInit() { if (this.data) this.form.patchValue(this.data); }

  guardar() {
    if (this.form.invalid) return;
    this.saving = true;
    const m: MateriaPrima = this.form.value;
    const op = this.data
      ? this.repo.actualizar(this.data.idMateriaPrima!, m)
      : this.repo.guardar(m);
    op.subscribe({
      next: () => this.dialogRef.close(this.data ? 'Materia prima actualizada' : 'Materia prima creada'),
      error: () => { this.saving = false; }
    });
  }
}
