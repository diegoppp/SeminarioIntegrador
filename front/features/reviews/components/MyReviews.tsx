import ReviewForm from "@/features/reviews/components/ReviewForm";
import Stars from "@/features/reviews/components/Stars";
import type {
  EventoParaOpinar,
  NuevaResena,
} from "@/features/reviews/types/reviews";
import { formatFullDate } from "@/lib/utils";

interface MyReviewsProps {
  eventos: EventoParaOpinar[];
  onPublicar: (eventoId: number, resena: NuevaResena) => Promise<void>;
}

export default function MyReviews({ eventos, onPublicar }: MyReviewsProps) {
  if (!eventos.length) return null;

  return (
    <section className="mt-12" aria-labelledby="mis-resenas">
      <h2 id="mis-resenas" className="font-serif text-3xl tracking-tight">
        ¿Qué te parecieron?
      </h2>
      <p className="mt-2 text-sm text-muted-foreground">
        Eventos a los que compraste entrada y ya terminaron. Podés dejar una
        reseña por evento.
      </p>

      <div className="mt-6 grid items-start gap-4 md:grid-cols-2">
        {eventos.map((evento) => (
          <article
            key={evento.eventoId}
            className="rounded-lg border border-border bg-card p-5"
          >
            <h3 className="text-lg">{evento.nombre}</h3>
            <p className="mt-1 text-xs text-muted-foreground">
              {formatFullDate(evento.fechaHoraInicio)}
            </p>
            <p className="mt-2 text-xs text-muted-foreground">
              {evento.promedio === null
                ? "Todavía nadie opinó sobre este evento."
                : `Promedio: ${evento.promedio.toLocaleString("es-AR")} de 5 · ${evento.cantidad} ${evento.cantidad === 1 ? "reseña" : "reseñas"}`}
            </p>

            {evento.miResena ? (
              <div className="mt-4 border-t border-border pt-4">
                <p className="mb-2 text-xs text-muted-foreground">Tu reseña</p>
                <Stars puntuacion={evento.miResena.puntuacion} />
                <p className="mt-2 text-sm wrap-anywhere">
                  {evento.miResena.comentario}
                </p>
              </div>
            ) : (
              <ReviewForm
                eventoId={evento.eventoId}
                nombreEvento={evento.nombre}
                onPublicar={(resena) => onPublicar(evento.eventoId, resena)}
              />
            )}
          </article>
        ))}
      </div>
    </section>
  );
}
