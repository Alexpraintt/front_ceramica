import { Categoria } from './categoria.model';

export interface Producto {
  idProducto?: number;
  categoria?: Categoria;
  codigo: string;
  nombre: string;
  descripcion?: string;
  precioVenta: number;
  stockActual?: number;
  stockMinimo?: number;
  estado: boolean;
}
