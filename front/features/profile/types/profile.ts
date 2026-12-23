export type UserRole =
  | "CLIENTE"
  | "PRODUCTOR"
  | "ORGANIZADOR"
  | "ADMIN"
  | "SUPERADMIN";

export interface Profile {
  id: string;
  nombre: string;
  apellido: string;
  dni: string;
  email: string;
  rol: UserRole;
  telefono: string | null;
  provincia: string | null;
  fechaNacimiento: string | null;
}


export interface ProfileFormValues {
  nombre: string;
  apellido: string;
  telefono: string;
  provincia: string;
  fechaNacimiento: string;
}

export const ROLE_LABELS: Record<UserRole, string> = {
  CLIENTE: "Comprador",
  PRODUCTOR: "Productor",
  ORGANIZADOR: "Organizador",
  ADMIN: "Administrador",
  SUPERADMIN: "Administrador",
};

