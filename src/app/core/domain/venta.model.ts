import { Cliente } from './cliente.model';
import { Usuario } from './usuario.model';

export type EstadoVenta = 'PENDIENTE' | 'PAGADA' | 'ANULADA';

export interface Venta {
  idVenta?: number;
  cliente?: Cliente;
  usuario?: Usuario;
  fechaVenta?: string;
  subtotal: number;
  igv: number;
  total: number;
  estado: EstadoVenta;
}
