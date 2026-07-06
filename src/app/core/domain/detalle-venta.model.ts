import { Venta } from './venta.model';
import { Producto } from './producto.model';

export interface DetalleVenta {
  idDetalleVenta?: number;
  venta?: Partial<Venta>;
  producto?: Partial<Producto>;
  cantidad: number;
  precioUnitario: number;
  subtotal: number;
}

/** Línea temporal usada solo en el formulario (antes de guardar) */
export interface LineaVenta {
  producto: Producto;
  cantidad: number;
  precioUnitario: number;
  subtotal: number;
}
