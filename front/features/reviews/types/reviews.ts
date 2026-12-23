export interface NuevaResena {
  puntuacion: number;
  comentario: string;
}

export interface EventoParaOpinar {
  eventoId: number;
  nombre: string;
  fechaHoraInicio: string;
  cantidad: number;
  promedio: number | null;
  miResena: NuevaResena | null;
}

export interface ResenaPublica extends NuevaResena {
  id: string;
  autor: string;
  evento: string;
  creadoEn: string;
}

export interface ResenasOrganizador {
  cantidad: number;
  promedio: number | null;
  resenas: ResenaPublica[];
}
