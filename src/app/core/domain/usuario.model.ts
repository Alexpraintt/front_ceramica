import { Rol } from './rol.model';

export interface Usuario {
  idUsuario?: number;
  rol?: Rol;
  nombres: string;
  apellidos: string;
  correo: string;
  password?: string;
  estado: boolean;
}
