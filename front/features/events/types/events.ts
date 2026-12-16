export interface EventLocationDraft {
  nombre: string;
  direccion: string;
  latitude: number | null;
  longitude: number | null;
}

export interface SectorOption {
  id: number;
  nombre: string;
  capacidad: number;
}

export interface CreateEventDraft {
  nombre: string;
  descripcion: string;
  fechaInicio: string;
  horaInicio: string;
  fechaFin: string;
  horaFin: string;
  tipoEventoNombre: string;
  estadoEvento: string;
}

export interface SectorDraft {
  nombre: string;
  capacidad: string;
}

export interface TipoEvento {
  nombre: string;
  descripcion: string;
}

export interface UbicacionEvento {
  idUbicacion: number;
  nombre: string;
  direccion: string;
  capacidad: number | null;
  latitude: number | null;
  longitude: number | null;
}

export interface Sector {
  id: number;
  nombre: string;
  capacidad: number;
}

export interface TarifaEntrada {
  id: number;
  eventoId: number;
  sectorId: number;
  monto: number | string;
  disponibles?: number;
  sector?: Sector;
  evento?: Evento;
}

export interface Entrada {
  id: number;
  fechaEmision: string;
  codigoQR?: string | null;
  eventoId: number;
  sectorId: number;
  tarifaEntradaId?: number | null;
  sector?: Sector;
  tarifaEntrada?: TarifaEntrada | null;
}

export interface Evento {
  id: number;
  nombre: string;
  descripcion: string;
  fechaHoraInicio: string;
  fechaHoraFin: string;
  tipoEventoNombre: string;
  tipoEvento: TipoEvento;
  estadoEvento: string;
  ubicacionEvento: UbicacionEvento;
  entradasRestantes?: number;
  entradas?: Entrada[];
  tarifasEntrada?: TarifaEntrada[];
  imagenArchivo?: string | null;
}

export type CreateEventoInput = Omit<
  Evento,
  "id" | "tipoEvento" | "ubicacionEvento"
> & {
  idUbicacion: number;
};

export type Event = Evento & {
  title?: string;
  tag?: string;
  color?: string;
  category?: string;
  artist?: string;
  date?: string;
  price?: number;
  city?: string;
  fullDate?: string;
  place?: string;
};
