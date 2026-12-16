export type EstadoSolicitud = "PENDIENTE" | "APROBADA" | "RECHAZADA";

export type RolSolicitado = "PRODUCTOR" | "ORGANIZADOR";

export interface SolicitudRol {
  tipoSolicitud: "ROL";
  id: string;
  rolSolicitado: RolSolicitado;
  estado: EstadoSolicitud;
  motivo?: string | null;
  comentarioAdmin?: string | null;
  fechaCreacion: string;
  fechaResolucion?: string | null;
  usuario?: {
    id: string;
    nombre: string;
    apellido: string;
    email: string;
    rol: string;
  };
}

export interface SolicitudEvento {
  tipoSolicitud: "EVENTO";
  id: string;
  eventoId: number;
  tipo: "EDITAR" | "CANCELAR";
  motivo: string;
  cambios?: Record<string, unknown> | null;
  estado: EstadoSolicitud;
  fechaCreacion: string;
  comentarioAdmin?: string | null;
  evento?: {
    id: number;
    nombre: string;
  };
  usuario?: {
    nombre: string;
    apellido: string;
    email: string;
  };
}

export type SolicitudAdministrativa = SolicitudRol | SolicitudEvento;
