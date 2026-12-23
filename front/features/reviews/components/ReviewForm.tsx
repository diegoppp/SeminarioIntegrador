import { useState, type FormEvent } from "react";
import { Star } from "lucide-react";
import PrimaryAction from "@/components/ui/PrimaryAction";
import type { NuevaResena } from "@/features/reviews/types/reviews";

const MAXIMO_COMENTARIO = 500;

interface ReviewFormProps {
  eventoId: number;
  nombreEvento: string;
  onPublicar: (resena: NuevaResena) => Promise<void>;
}

export default function ReviewForm({
  eventoId,
  nombreEvento,
  onPublicar,
}: ReviewFormProps) {
  const [puntuacion, setPuntuacion] = useState(0);
  const [comentario, setComentario] = useState("");
  const [enviando, setEnviando] = useState(false);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setEnviando(true);
    await onPublicar({ puntuacion, comentario: comentario.trim() });
    setEnviando(false);
  };

  return (
    <form onSubmit={handleSubmit} className="mt-4 grid gap-3">
      <fieldset className="m-0 flex gap-1 border-0 p-0">
        <legend className="sr-only">Puntuación de {nombreEvento}</legend>
        {[1, 2, 3, 4, 5].map((estrella) => (
          <label
            key={estrella}
            className="cursor-pointer rounded has-focus-visible:outline-2 has-focus-visible:outline-primary"
          >
            <input
              type="radio"
              name={`puntuacion-${eventoId}`}
              value={estrella}
              checked={puntuacion === estrella}
              onChange={() => setPuntuacion(estrella)}
              className="sr-only"
            />
            <span className="sr-only">
              {estrella} {estrella === 1 ? "estrella" : "estrellas"}
            </span>
            <Star
              size={26}
              aria-hidden="true"
              className={
                estrella <= puntuacion
                  ? "text-primary"
                  : "text-muted-foreground"
              }
              fill={estrella <= puntuacion ? "currentColor" : "none"}
            />
          </label>
        ))}
      </fieldset>

      <label className="grid gap-2 text-sm">
        Tu comentario
        <textarea
          value={comentario}
          onChange={(event) => setComentario(event.target.value)}
          maxLength={MAXIMO_COMENTARIO}
          rows={3}
          placeholder="Contá cómo estuvo el evento"
          className="rounded-md border border-border bg-background px-3 py-2"
        />
      </label>

      <div className="flex items-center justify-between gap-3">
        <small className="text-xs text-muted-foreground">
          {comentario.length}/{MAXIMO_COMENTARIO}
        </small>
        <PrimaryAction
          type="submit"
          className="disabled:opacity-50"
          disabled={!puntuacion || !comentario.trim() || enviando}
        >
          {enviando ? "Publicando..." : "Publicar reseña"}
        </PrimaryAction>
      </div>
    </form>
  );
}
