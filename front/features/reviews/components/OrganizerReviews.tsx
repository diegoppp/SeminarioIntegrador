import Stars from "@/features/reviews/components/Stars";
import { useOrganizerReviews } from "@/features/reviews/hooks/useOrganizerReviews";

interface OrganizerReviewsProps {
  eventoId: number;
}

export default function OrganizerReviews({ eventoId }: OrganizerReviewsProps) {
  const data = useOrganizerReviews(eventoId);
  if (!data) return null;

  return (
    <section
      className="mt-4.75 rounded-md bg-[#1f1f1f] p-4.25"
      aria-label="Reseñas del organizador"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <span>Reseñas del organizador</span>
        {data.promedio === null ? (
          <span className="text-muted-foreground">Todavía no tiene</span>
        ) : (
          <span className="flex items-center gap-2">
            <Stars puntuacion={data.promedio} />
            <strong>{data.promedio.toLocaleString("es-AR")}</strong>
            <span className="text-muted-foreground">
              ({data.cantidad} {data.cantidad === 1 ? "reseña" : "reseñas"})
            </span>
          </span>
        )}
      </div>

      {data.resenas.length > 0 && (
        <details className="mt-3 text-xs">
          <summary className="cursor-pointer text-primary">
            Ver las últimas reseñas
          </summary>
          <ul className="m-0 mt-3 grid list-none gap-3 p-0">
            {data.resenas.map((resena) => (
              <li key={resena.id} className="border-t border-border pt-3">
                <div className="flex flex-wrap items-center gap-2">
                  <Stars puntuacion={resena.puntuacion} />
                  <strong>{resena.autor}</strong>
                  <span className="text-muted-foreground">
                    en {resena.evento}
                  </span>
                </div>
                <p className="mt-1.5 text-sm wrap-anywhere">
                  {resena.comentario}
                </p>
              </li>
            ))}
          </ul>
        </details>
      )}
    </section>
  );
}
