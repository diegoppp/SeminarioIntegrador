export interface OrganizerEvent {
  id: number
  nombre: string
  descripcion: string
  fechaHoraInicio: string
  fechaHoraFin: string
  tipoEventoNombre: string
  estadoEvento: string
  imagenArchivo?: string | null
  entradasRestantes?: number
  ubicacionEvento?: {
    idUbicacion: number
    nombre: string
    direccion: string
  }
}
