import { Component, Inject, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatDialogRef, MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatSelectModule } from '@angular/material/select';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { ClienteRepository } from '../../infraestructure/repositories/cliente.repository';
import { Cliente } from '../../core/domain/cliente.model';

@Component({
  selector: 'app-cliente-modal',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, MatDialogModule, MatFormFieldModule, MatInputModule, MatButtonModule, MatSelectModule, MatSlideToggleModule],
  template: `
    <h2 mat-dialog-title class="modal-title">{{ data ? 'Editar' : 'Nuevo' }} Cliente</h2>
    <mat-dialog-content>
      <form [formGroup]="form" class="modal-form">
        <div class="form-row">
          <mat-form-field appearance="outline" class="half">
            <mat-label>Tipo Cliente</mat-label>
            <mat-select formControlName="tipoCliente" (selectionChange)="onTipoChange()">
              <mat-option value="PERSONA">Persona Natural</mat-option>
              <mat-option value="EMPRESA">Empresa</mat-option>
            </mat-select>
          </mat-form-field>
          <mat-form-field appearance="outline" class="half">
            <mat-label>Documento (DNI/RUC)</mat-label>
            <input matInput formControlName="documento">
          </mat-form-field>
        </div>

        @if (form.get('tipoCliente')?.value === 'PERSONA') {
          <div class="form-row">
            <mat-form-field appearance="outline" class="half">
              <mat-label>Nombres</mat-label>
              <input matInput formControlName="nombres">
            </mat-form-field>
            <mat-form-field appearance="outline" class="half">
              <mat-label>Apellidos</mat-label>
              <input matInput formControlName="apellidos">
            </mat-form-field>
          </div>
        } @else {
          <mat-form-field appearance="outline" class="full">
            <mat-label>Razón Social</mat-label>
            <input matInput formControlName="razonSocial">
          </mat-form-field>
        }

        <div class="form-row">
          <mat-form-field appearance="outline" class="half">
            <mat-label>Teléfono</mat-label>
            <input matInput formControlName="telefono">
          </mat-form-field>
          <mat-form-field appearance="outline" class="half">
            <mat-label>Correo</mat-label>
            <input matInput formControlName="correo" type="email">
          </mat-form-field>
        </div>
        <mat-form-field appearance="outline" class="full">
          <mat-label>Dirección</mat-label>
          <input matInput formControlName="direccion">
        </mat-form-field>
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
    .modal-form  { display:flex; flex-direction:column; gap:2px; padding-top:8px; min-width:440px; }
    .form-row { display:flex; gap:12px; }
    .full { width:100%; }
    .half { flex:1; }
    .btn-save { background-color:#ff6b00 !important; color:#fff !important; }
  `]
})
export class ClienteModalComponent implements OnInit {
  private fb   = inject(FormBuilder);
  private repo = inject(ClienteRepository);
  saving = false;
  form: FormGroup;

  constructor(
    public dialogRef: MatDialogRef<ClienteModalComponent>,
    @Inject(MAT_DIALOG_DATA) public data: Cliente | null
  ) {
    this.form = this.fb.group({
      tipoCliente: ['PERSONA', Validators.required],
      documento:   ['', Validators.required],
      nombres:     [''],
      apellidos:   [''],
      razonSocial: [''],
      telefono:    [''],
      correo:      ['', Validators.email],
      direccion:   [''],
      estado:      [true]
    });
  }

  ngOnInit() { if (this.data) this.form.patchValue(this.data); }

  onTipoChange() {
    // limpiar campos del tipo contrario
    const tipo = this.form.get('tipoCliente')?.value;
    if (tipo === 'EMPRESA') {
      this.form.patchValue({ nombres: '', apellidos: '' });
    } else {
      this.form.patchValue({ razonSocial: '' });
    }
  }

  guardar() {
    if (this.form.invalid) return;
    this.saving = true;
    const cliente: Cliente = this.form.value;
    const op = this.data
      ? this.repo.actualizar(this.data.idCliente!, cliente)
      : this.repo.guardar(cliente);

    op.subscribe({
      next: () => this.dialogRef.close(this.data ? 'Cliente actualizado' : 'Cliente creado'),
      error: () => { this.saving = false; }
    });
  }
}
