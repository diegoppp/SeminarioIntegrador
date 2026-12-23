import { Star } from "lucide-react";

interface StarsProps {
  puntuacion: number;
}

export default function Stars({ puntuacion }: StarsProps) {
  return (
    <span
      role="img"
      aria-label={`${puntuacion.toLocaleString("es-AR")} de 5 estrellas`}
      className="inline-flex gap-0.5"
    >
      {[1, 2, 3, 4, 5].map((estrella) => {
        const activa = estrella <= Math.round(puntuacion);
        return (
          <Star
            key={estrella}
            size={15}
            className={activa ? "text-primary" : "text-muted-foreground"}
            fill={activa ? "currentColor" : "none"}
          />
        );
      })}
    </span>
  );
}
