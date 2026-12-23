"use client";

import { useState } from "react";
import { Download } from "lucide-react";
import { toast } from "sonner";
import { descargarExcelMetricas } from "@/features/organizer/utils/exportMetricsToExcel";
import type { MetricasOrganizador } from "@/features/organizer/types/metrics";

interface ExportMetricsButtonProps {
  metricas: MetricasOrganizador;
}

export default function ExportMetricsButton({
  metricas,
}: ExportMetricsButtonProps) {
  const [exportando, setExportando] = useState(false);

  const exportar = async () => {
    setExportando(true);
    try {
      await descargarExcelMetricas(metricas);
    } catch {
      toast.error("No se pudo crear el Excel. Intentalo de nuevo.");
    } finally {
      setExportando(false);
    }
  };

  return (
    <button
      type="button"
      onClick={exportar}
      disabled={exportando}
      className="inline-flex items-center gap-2 rounded-md border border-border bg-transparent px-3.5 py-2 text-sm font-medium text-foreground hover:bg-muted disabled:opacity-50"
    >
      <Download size={16} />
      {exportando ? "Exportando..." : "Exportar a Excel"}
    </button>
  );
}
