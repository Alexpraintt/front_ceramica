import { Component, Inject, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatDialogRef, MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { CategoriaRepository } from '../../../infraestructure/repositories/categoria.repository';
import { Categoria } from '../../../core/domain/categoria.model';

@Component({
  selector: 'app-categoria-modal',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, MatDialogModule, MatFormFieldModule, MatInputModule, MatButtonModule, MatSlideToggleModule],
  template: `
    <h2 mat-dialog-title style="color:#004b87; font-weight:bold;">{{ data ? 'Editar' : 'Nueva' }} Categoría</h2>
    <mat-dialog-content>
      <form [formGroup]="form" style="display:flex; flex-direction:column; padding-top:10px;">
        <mat-form-field appearance="outline">
          <mat-label>Nombre</mat-label>
          <input matInput formControlName="nombre">
        </mat-form-field>

        <mat-form-field appearance="outline">
          <mat-label>Descripción</mat-label>
          <textarea matInput formControlName="descripcion" rows="3"></textarea>
        </mat-form-field>

        <mat-slide-toggle formControlName="estado" color="primary">Estado Activo</mat-slide-toggle>
      </form>
    </mat-dialog-content>
    <mat-dialog-actions align="end">
      <button mat-button mat-dialog-close>Cancelar</button>
      <button mat-raised-button style="background-color:#ff6b00; color:white;" [disabled]="form.invalid" (click)="guardar()">Guardar</button>
    </mat-dialog-actions>
  `
})
export class CategoriaModalComponent implements OnInit {
  private fb = inject(FormBuilder);
  private repo = inject(CategoriaRepository);
  form: FormGroup;

  constructor(
    public dialogRef: MatDialogRef<CategoriaModalComponent>,
    @Inject(MAT_DIALOG_DATA) public data: Categoria
  ) {
    this.form = this.fb.group({
      nombre: ['', Validators.required],
      descripcion: [''],
      estado: [true]
    });
  }

  ngOnInit() {
    if (this.data) this.form.patchValue(this.data);
  }

  guardar() {
    if (this.form.invalid) return;
    const cat: Categoria = this.form.value;

    if (this.data) {
      this.repo.actualizar(this.data.idCategoria!, cat).subscribe(() => this.dialogRef.close(true));
    } else {
      this.repo.guardar(cat).subscribe(() => this.dialogRef.close(true));
    }
  }
}