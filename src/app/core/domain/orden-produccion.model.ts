export type EstadoOrden = 'PENDIENTE' | 'EN_PROCESO' | 'FINALIZADA' | 'CANCELADA';

export interface OrdenProduccion {
  idOrden?: number;
  codigoOrden: string;
  fechaInicio?: string;
  fechaFin?: string;
  estado: EstadoOrden;
  observacion?: string;
}
