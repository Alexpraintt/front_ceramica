export type TipoCliente = 'PERSONA' | 'EMPRESA';

export interface Cliente {
  idCliente?: number;
  tipoCliente: TipoCliente;
  documento: string;
  nombres?: string;
  apellidos?: string;
  razonSocial?: string;
  telefono?: string;
  correo?: string;
  direccion?: string;
  estado: boolean;
}
