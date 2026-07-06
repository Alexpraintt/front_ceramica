export interface MateriaPrima {
  idMateriaPrima?: number;
  codigo: string;
  nombre: string;
  stockActual?: number;
  stockMinimo?: number;
  estado: boolean;
}
