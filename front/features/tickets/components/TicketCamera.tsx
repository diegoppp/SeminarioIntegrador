import type { RefObject } from "react";

interface TicketCameraProps {
  videoRef: RefObject<HTMLVideoElement | null>;
  escaneando: boolean;
  validando: boolean;
  onStart: () => void;
  onStop: () => void;
}

export default function TicketCamera({
  videoRef,
  escaneando,
  validando,
  onStart,
  onStop,
}: TicketCameraProps) {
  return (
    <div className="grid gap-3">
      {escaneando ? (
        <>
          <video
            ref={videoRef}
            muted
            playsInline
            className="max-h-96 w-full rounded-md bg-black object-cover"
          />
          <button
            type="button"
            onClick={onStop}
            className="rounded-md border border-border px-4 py-2 text-sm"
          >
            Detener cámara
          </button>
        </>
      ) : (
        <button
          type="button"
          disabled={validando}
          onClick={onStart}
          className="rounded-md bg-primary px-4 py-3 text-sm font-semibold text-primary-foreground disabled:opacity-60"
        >
          {validando ? "Validando..." : "Abrir cámara y escanear QR"}
        </button>
      )}
      <p className="text-xs text-muted-foreground">
        Permití el acceso a la cámara. En producción, el sitio debe abrirse por
        HTTPS.
      </p>
    </div>
  );
}
