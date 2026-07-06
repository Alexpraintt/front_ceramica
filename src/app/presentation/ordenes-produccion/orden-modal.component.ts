import { Component, Inject, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatDialogRef, MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatSelectModule } from '@angular/material/select';
import { OrdenProduccionRepository } from '../../infraestructure/repositories/orden-produccion.repository';
import { OrdenProduccion } from '../../core/domain/orden-produccion.model';

@Component({
  selector: 'app-orden-modal',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, MatDialogModule, MatFormFieldModule, MatInputModule, MatButtonModule, MatSelectModule],
  template: `
    <h2 mat-dialog-title class="modal-title">{{ data ? 'Editar' : 'Nueva' }} Orden de Producción</h2>
    <mat-dialog-content>
      <form [formGroup]="form" class="modal-form">
        <div class="form-row">
          <mat-form-field appearance="outline" class="half">
            <mat-label>Código Orden</mat-label>
            <input matInput formControlName="codigoOrden" placeholder="OP-2024-001">
          </mat-form-field>
          <mat-form-field appearance="outline" class="half">
            <mat-label>Estado</mat-label>
            <mat-select formControlName="estado">
              <mat-option value="PENDIENTE">Pendiente</mat-option>
              <mat-option value="EN_PROCESO">En Proceso</mat-option>
              <mat-option value="FINALIZADA">Finalizada</mat-option>
              <mat-option value="CANCELADA">Cancelada</mat-option>
            </mat-select>
          </mat-form-field>
        </div>
        <div class="form-row">
          <mat-form-field appearance="outline" class="half">
            <mat-label>Fecha Inicio</mat-label>
            <input matInput type="date" formControlName="fechaInicio">
          </mat-form-field>
          <mat-form-field appearance="outline" class="half">
            <mat-label>Fecha Fin</mat-label>
            <input matInput type="date" formControlName="fechaFin">
          </mat-form-field>
        </div>
        <mat-form-field appearance="outline" class="full">
          <mat-label>Observación</mat-label>
          <textarea matInput formControlName="observacion" rows="3"></textarea>
        </mat-form-field>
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
    .modal-form  { display:flex; flex-direction:column; gap:4px; padding-top:8px; min-width:400px; }
    .form-row { display:flex; gap:12px; }
    .full { width:100%; }
    .half { flex:1; }
    .btn-save { background-color:#ff6b00 !important; color:#fff !important; }
  `]
})
export class OrdenModalComponent implements OnInit {
  private fb   = inject(FormBuilder);
  private repo = inject(OrdenProduccionRepository);
  saving = false;
  form: FormGroup;

  constructor(
    public dialogRef: MatDialogRef<OrdenModalComponent>,
    @Inject(MAT_DIALOG_DATA) public data: OrdenProduccion | null
  ) {
    this.form = this.fb.group({
      codigoOrden:  ['', Validators.required],
      estado:       ['PENDIENTE', Validators.required],
      fechaInicio:  [''],
      fechaFin:     [''],
      observacion:  ['']
    });
  }

  ngOnInit() { if (this.data) this.form.patchValue(this.data); }

  guardar() {
    if (this.form.invalid) return;
    this.saving = true;
    const o: OrdenProduccion = this.form.value;
    const op = this.data
      ? this.repo.actualizar(this.data.idOrden!, o)
      : this.repo.guardar(o);
    op.subscribe({
      next: () => this.dialogRef.close(this.data ? 'Orden actualizada' : 'Orden creada'),
      error: () => { this.saving = false; }
    });
  }
}
