import { Component, Inject, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatDialogRef, MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatSelectModule } from '@angular/material/select';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { UsuarioRepository } from '../../infraestructure/repositories/usuario.repository';
import { RolRepository } from '../../infraestructure/repositories/rol.repository';
import { Usuario } from '../../core/domain/usuario.model';
import { Rol } from '../../core/domain/rol.model';

@Component({
  selector: 'app-usuario-modal',
  standalone: true,
  imports: [
    CommonModule, ReactiveFormsModule, MatDialogModule,
    MatFormFieldModule, MatInputModule, MatButtonModule,
    MatSelectModule, MatSlideToggleModule, MatProgressSpinnerModule
  ],
  template: `
    <h2 mat-dialog-title class="modal-title">Nuevo Usuario</h2>
    <mat-dialog-content>
      <form [formGroup]="form" class="modal-form">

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

        <mat-form-field appearance="outline" class="full">
          <mat-label>Correo electrónico</mat-label>
          <input matInput formControlName="correo" type="email">
          <mat-error>Ingresa un correo válido</mat-error>
        </mat-form-field>

        <mat-form-field appearance="outline" class="full">
          <mat-label>Contraseña</mat-label>
          <input matInput formControlName="password" type="password">
        </mat-form-field>

        <mat-form-field appearance="outline" class="full">
          <mat-label>Rol</mat-label>
          <mat-select formControlName="rolId">
            @if (cargandoRoles) {
              <mat-option disabled>Cargando roles...</mat-option>
            }
            @for (r of roles; track r.idRol) {
              <mat-option [value]="r.idRol">
                {{ r.nombre }}
                @if (r.descripcion) { — {{ r.descripcion }} }
              </mat-option>
            }
            @if (!cargandoRoles && roles.length === 0) {
              <mat-option disabled>No hay roles disponibles</mat-option>
            }
          </mat-select>
          <mat-hint>
            @if (!cargandoRoles && roles.length === 0) {
              Primero crea un rol en el módulo Roles
            }
          </mat-hint>
        </mat-form-field>

        <mat-slide-toggle formControlName="estado" color="primary">Estado Activo</mat-slide-toggle>
      </form>
    </mat-dialog-content>
    <mat-dialog-actions align="end">
      <button mat-button mat-dialog-close>Cancelar</button>
      <button mat-raised-button class="btn-save"
        [disabled]="form.invalid || saving"
        (click)="guardar()">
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
export class UsuarioModalComponent implements OnInit {
  private fb      = inject(FormBuilder);
  private repo    = inject(UsuarioRepository);
  private rolRepo = inject(RolRepository);

  roles: Rol[]    = [];
  cargandoRoles   = true;
  saving          = false;

  form: FormGroup = this.fb.group({
    nombres:   ['', Validators.required],
    apellidos: ['', Validators.required],
    correo:    ['', [Validators.required, Validators.email]],
    password:  ['', Validators.required],
    rolId:     [null],
    estado:    [true]
  });

  constructor(
    public dialogRef: MatDialogRef<UsuarioModalComponent>,
    @Inject(MAT_DIALOG_DATA) public data: null
  ) {}

  ngOnInit() {
    this.rolRepo.listar().subscribe({
      next: (r) => { this.roles = r.filter(x => x.estado); this.cargandoRoles = false; },
      error: ()  => { this.cargandoRoles = false; }
    });
  }

  guardar() {
    if (this.form.invalid) return;
    this.saving = true;

    const { rolId, ...rest } = this.form.value;
    const usuario: Usuario = {
      ...rest,
      rol: rolId ? { idRol: rolId } as Rol : undefined
    };

    this.repo.guardar(usuario).subscribe({
      next: () => this.dialogRef.close('Usuario creado'),
      error: () => { this.saving = false; }
    });
  }
}
