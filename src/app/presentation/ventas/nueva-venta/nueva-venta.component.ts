import { Component, OnInit, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatDialogRef, MatDialogModule } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatDividerModule } from '@angular/material/divider';
import { MatTableModule } from '@angular/material/table';
import { concatMap, from } from 'rxjs';

import { VentaRepository } from '../../../infraestructure/repositories/venta.repository';
import { ClienteRepository } from '../../../infraestructure/repositories/cliente.repository';
import { ProductoRepository } from '../../../infraestructure/repositories/producto.repository';
import { UsuarioRepository } from '../../../infraestructure/repositories/usuario.repository';
import { Venta } from '../../../core/domain/venta.model';
import { Cliente } from '../../../core/domain/cliente.model';
import { Producto } from '../../../core/domain/producto.model';
import { Usuario } from '../../../core/domain/usuario.model';
import { LineaVenta } from '../../../core/domain/detalle-venta.model';

const IGV_RATE = 0.18;

@Component({
  selector: 'app-nueva-venta',
  standalone: true,
  imports: [
    CommonModule, ReactiveFormsModule, MatDialogModule,
    MatFormFieldModule, MatInputModule, MatSelectModule,
    MatButtonModule, MatIconModule, MatDividerModule, MatTableModule
  ],
  templateUrl: './nueva-venta.component.html',
  styleUrls: ['./nueva-venta.component.css']
})
export class NuevaVentaComponent implements OnInit {
  private ventaRepo    = inject(VentaRepository);
  private clienteRepo  = inject(ClienteRepository);
  private productoRepo = inject(ProductoRepository);
  private usuarioRepo  = inject(UsuarioRepository);
  private fb           = inject(FormBuilder);
  public  dialogRef    = inject(MatDialogRef<NuevaVentaComponent>);

  clientes  : Cliente[]  = [];
  productos : Producto[] = [];
  usuarios  : Usuario[]  = [];
  lineas = signal<LineaVenta[]>([]);
  saving = false;

  columnaLineas = ['producto', 'precio', 'cantidad', 'subtotal', 'quitar'];

  cabecera: FormGroup = this.fb.group({
    clienteId:  [null, Validators.required],
    usuarioId:  [null, Validators.required],
    estado:     ['PENDIENTE']
  });

  lineaForm: FormGroup = this.fb.group({
    productoId: [null, Validators.required],
    cantidad:   [1,    [Validators.required, Validators.min(1)]]
  });

  subtotal = computed(() => this.lineas().reduce((s, l) => s + l.subtotal, 0));
  igv      = computed(() => Math.round(this.subtotal() * IGV_RATE * 100) / 100);
  total    = computed(() => Math.round((this.subtotal() + this.igv()) * 100) / 100);

  ngOnInit() {
    this.clienteRepo.listar().subscribe(d  => this.clientes  = d.filter(c => c.estado));
    this.productoRepo.listar().subscribe(d => this.productos = d.filter(p => p.estado && (p.stockActual ?? 0) > 0));
    this.usuarioRepo.listar().subscribe(d  => this.usuarios  = d.filter(u => u.estado));
  }

  productoSeleccionado(): Producto | undefined {
    const id = this.lineaForm.get('productoId')?.value;
    return this.productos.find(p => p.idProducto === id);
  }

  agregarLinea() {
    if (this.lineaForm.invalid) return;
    const prod = this.productoSeleccionado();
    if (!prod) return;

    const cantidad = Number(this.lineaForm.get('cantidad')?.value);
    const precio   = Number(prod.precioVenta);
    const sub      = Math.round(precio * cantidad * 100) / 100;

    // Si ya existe el producto, incrementa cantidad
    const existente = this.lineas().findIndex(l => l.producto.idProducto === prod.idProducto);
    if (existente >= 0) {
      this.lineas.update(ls => {
        const copia = [...ls];
        const nuevaCant = copia[existente].cantidad + cantidad;
        copia[existente] = {
          ...copia[existente],
          cantidad: nuevaCant,
          subtotal: Math.round(precio * nuevaCant * 100) / 100
        };
        return copia;
      });
    } else {
      this.lineas.update(ls => [...ls, { producto: prod, cantidad, precioUnitario: precio, subtotal: sub }]);
    }
    this.lineaForm.reset({ productoId: null, cantidad: 1 });
  }

  quitarLinea(index: number) {
    this.lineas.update(ls => ls.filter((_, i) => i !== index));
  }

  actualizarCantidad(index: number, cantidad: number) {
    if (cantidad < 1) return;
    this.lineas.update(ls => {
      const copia = [...ls];
      const precio = copia[index].precioUnitario;
      copia[index] = { ...copia[index], cantidad, subtotal: Math.round(precio * cantidad * 100) / 100 };
      return copia;
    });
  }

  guardar() {
    if (this.cabecera.invalid || this.lineas().length === 0) return;
    this.saving = true;

    const { clienteId, usuarioId, estado } = this.cabecera.value;
    const venta: Venta = {
      cliente:  { idCliente: clienteId }  as Cliente,
      usuario:  { idUsuario: usuarioId }  as Usuario,
      estado,
      subtotal: this.subtotal(),
      igv:      this.igv(),
      total:    this.total()
    };

    // 1. Guardar cabecera
    this.ventaRepo.guardar(venta).subscribe({
      next: (ventaGuardada) => {
        // 2. Guardar cada detalle secuencialmente
        const detalles = this.lineas().map(l => ({
          venta:         { idVenta: ventaGuardada.idVenta },
          producto:      { idProducto: l.producto.idProducto },
          cantidad:      l.cantidad,
          precioUnitario: l.precioUnitario,
          subtotal:      l.subtotal
        }));

        from(detalles).pipe(
          concatMap(d => this.ventaRepo.guardarDetalle(d as any))
        ).subscribe({
          complete: () => this.dialogRef.close('Venta registrada correctamente'),
          error:    () => {
            // La venta se guardó pero algún detalle falló
            this.dialogRef.close('Venta creada (algunos detalles pueden no haberse guardado)');
          }
        });
      },
      error: () => { this.saving = false; }
    });
  }

  nombreCliente(c: Cliente): string {
    return c.tipoCliente === 'EMPRESA'
      ? (c.razonSocial ?? c.documento)
      : `${c.nombres ?? ''} ${c.apellidos ?? ''}`.trim() || c.documento;
  }
}
