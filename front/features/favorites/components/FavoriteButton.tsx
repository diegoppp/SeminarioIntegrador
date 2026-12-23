import { Heart } from "lucide-react";

interface FavoriteButtonProps {
  nombreEvento: string;
  activo: boolean;
  onToggle: () => void;
}

export default function FavoriteButton({
  nombreEvento,
  activo,
  onToggle,
}: FavoriteButtonProps) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-pressed={activo}
      aria-label={`Guardar ${nombreEvento} en favoritos`}
      title={activo ? "Quitar de favoritos" : "Guardar en favoritos"}
      className="grid size-10 cursor-pointer place-items-center rounded-full border-0 bg-black/60 text-white transition-transform hover:scale-110"
    >
      <Heart
        size={19}
        className={activo ? "text-red-500" : ""}
        fill={activo ? "currentColor" : "none"}
      />
    </button>
  );
}
