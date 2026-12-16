export interface EventoMetrica {
  eventoId: number;
  nombre: string;
  estadoEvento: string;
  fechaHoraInicio: string;
  entradasVendidas: number;
  entradasUsadas: number;
  ingresosBrutos: number;
}

export interface MetricasOrganizador {
  totalEventos: number;
  entradasVendidas: number;
  entradasUsadas: number;
  ingresosBrutos: number;
  eventos: EventoMetrica[];
}
