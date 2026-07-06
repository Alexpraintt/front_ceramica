import { Component, Inject, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatDialogRef, MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { RolRepository } from '../../infraestructure/repositories/rol.repository';
import { Rol } from '../../core/domain/rol.model';

@Component({
  selector: 'app-rol-modal',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, MatDialogModule, MatFormFieldModule, MatInputModule, MatButtonModule, MatSlideToggleModule],
  template: `
    <h2 mat-dialog-title class="modal-title">Nuevo Rol</h2>
    <mat-dialog-content>
      <form [formGroup]="form" class="modal-form">
        <mat-form-field appearance="outline" class="full">
          <mat-label>Nombre del Rol</mat-label>
          <input matInput formControlName="nombre" placeholder="Ej: ADMIN, VENDEDOR">
        </mat-form-field>
        <mat-form-field appearance="outline" class="full">
          <mat-label>Descripción</mat-label>
          <textarea matInput formControlName="descripcion" rows="3"></textarea>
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
    .modal-form  { display:flex; flex-direction:column; gap:4px; padding-top:8px; min-width:360px; }
    .full { width:100%; }
    .btn-save { background-color:#ff6b00 !important; color:#fff !important; }
  `]
})
export class RolModalComponent {
  private fb   = inject(FormBuilder);
  private repo = inject(RolRepository);
  saving = false;

  form: FormGroup = this.fb.group({
    nombre:      ['', Validators.required],
    descripcion: [''],
    estado:      [true]
  });

  constructor(
    public dialogRef: MatDialogRef<RolModalComponent>,
    @Inject(MAT_DIALOG_DATA) public data: Rol | null
  ) {
    if (data) this.form.patchValue(data);
  }

  guardar() {
    if (this.form.invalid) return;
    this.saving = true;
    const rol: Rol = this.form.value;
    this.repo.guardar(rol).subscribe({
      next: () => this.dialogRef.close('Rol creado'),
      error: () => { this.saving = false; }
    });
  }
}
