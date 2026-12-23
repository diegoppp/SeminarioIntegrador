import type { Evento } from "@/features/events/types/events";

export interface Recomendaciones {
  // "favoritos": se parecen a los guardados. "populares": los más guardados.
  motivo: "favoritos" | "populares";
  eventos: Evento[];
}
