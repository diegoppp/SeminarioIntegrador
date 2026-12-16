import { useCallback, useEffect, useRef, useState } from "react";
import { BrowserQRCodeReader, type IScannerControls } from "@zxing/browser";
import { apiErrorMessage, apiFetch } from "@/lib/api";

interface TicketValidationResult {
  validada: true;
  entradaId: number;
  eventoNombre: string;
  mensaje: string;
}

export function useTicketScanner(eventoId: string) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const procesandoRef = useRef(false);
  const [escaneando, setEscaneando] = useState(false);
  const [validando, setValidando] = useState(false);
  const [error, setError] = useState("");
  const [resultado, setResultado] = useState<TicketValidationResult | null>(
    null,
  );

  const validarCodigo = useCallback(
    async (codigoQR: string) => {
      if (!eventoId || procesandoRef.current) return;
      procesandoRef.current = true;
      setError("");
      setResultado(null);
      setValidando(true);
      try {
        const res = await apiFetch("/entries/validar", {
          method: "POST",
          body: JSON.stringify({ codigoQR, eventoId: Number(eventoId) }),
        });
        if (!res.ok) {
          throw new Error(
            await apiErrorMessage(res, "No se pudo validar la entrada"),
          );
        }
        setResultado(await res.json());
      } catch (requestError) {
        setError(
          requestError instanceof Error
            ? requestError.message
            : "Error de conexión",
        );
      } finally {
        setValidando(false);
        procesandoRef.current = false;
      }
    },
    [eventoId],
  );

  useEffect(() => {
    const video = videoRef.current;
    if (!escaneando || !video) return;

    let detenido = false;
    let controles: IScannerControls | undefined;
    const lector = new BrowserQRCodeReader();

    void lector
      .decodeFromVideoDevice(
        undefined,
        video,
        (resultadoQr, _errorQr, control) => {
          controles = control;
          if (!resultadoQr || procesandoRef.current) return;

          setEscaneando(false);
          void validarCodigo(resultadoQr.getText());
        },
      )
      .then((control) => {
        controles = control;
        if (detenido) control.stop();
      })
      .catch((cameraError: unknown) => {
        if (detenido) return;
        setEscaneando(false);
        setError(
          cameraError instanceof Error
            ? `No se pudo abrir la cámara: ${cameraError.message}`
            : "No se pudo abrir la cámara.",
        );
      });

    return () => {
      detenido = true;
      controles?.stop();
    };
  }, [escaneando, validarCodigo]);

  const iniciarEscaneo = () => {
    setError("");
    setResultado(null);
    setEscaneando(true);
  };

  const detenerEscaneo = () => setEscaneando(false);

  const reset = () => {
    setEscaneando(false);
    setError("");
    setResultado(null);
  };

  return {
    videoRef,
    escaneando,
    validando,
    error,
    resultado,
    iniciarEscaneo,
    detenerEscaneo,
    reset,
  };
}
