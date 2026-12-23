import type { Worksheet } from "exceljs";
import type { MetricasOrganizador } from "@/features/organizer/types/metrics";

const FORMATO_PLATA = '"$"#,##0.00';
const FORMATO_FECHA = "dd/mm/yyyy";
const TIPO_XLSX =
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";

// Excel guarda las fechas sin zona horaria. Pasamos el día que ve el usuario
// a UTC para que en el archivo no aparezca corrido un día.
function soloFecha(fechaHora: string) {
  const fecha = new Date(fechaHora);
  return new Date(
    Date.UTC(fecha.getFullYear(), fecha.getMonth(), fecha.getDate()),
  );
}

// Títulos en negrita y fijos arriba cuando se baja por la hoja.
function resaltarTitulos(hoja: Worksheet) {
  hoja.getRow(1).font = { bold: true };
  hoja.views = [{ state: "frozen", ySplit: 1 }];
}

// Arma el Excel en memoria, con tres hojas.
export async function crearExcelMetricas(metricas: MetricasOrganizador) {
  // La librería es pesada: se carga recién cuando se toca el botón.
  const { default: ExcelJS } = await import("exceljs");
  const libro = new ExcelJS.Workbook();

  const resumen = libro.addWorksheet("Resumen");
  resumen.columns = [
    { header: "Métrica", key: "metrica", width: 24 },
    { header: "Valor", key: "valor", width: 20 },
  ];
  resumen.addRows([
    { metrica: "Eventos", valor: metricas.totalEventos },
    { metrica: "Entradas vendidas", valor: metricas.entradasVendidas },
    { metrica: "Entradas utilizadas", valor: metricas.entradasUsadas },
  ]);
  const ingresos = resumen.addRow({
    metrica: "Ingresos brutos",
    valor: metricas.ingresosBrutos,
  });
  ingresos.getCell("valor").numFmt = FORMATO_PLATA;
  resaltarTitulos(resumen);

  const porEvento = libro.addWorksheet("Por evento");
  porEvento.columns = [
    { header: "Evento", key: "nombre", width: 36 },
    {
      header: "Fecha",
      key: "fecha",
      width: 14,
      style: { numFmt: FORMATO_FECHA },
    },
    { header: "Estado", key: "estado", width: 16 },
    { header: "Vendidas", key: "vendidas", width: 12 },
    { header: "Usadas", key: "usadas", width: 12 },
    {
      header: "Ingresos brutos",
      key: "ingresos",
      width: 20,
      style: { numFmt: FORMATO_PLATA },
    },
  ];
  porEvento.addRows(
    metricas.eventos.map((evento) => ({
      nombre: evento.nombre,
      fecha: soloFecha(evento.fechaHoraInicio),
      estado: evento.estadoEvento,
      vendidas: evento.entradasVendidas,
      usadas: evento.entradasUsadas,
      ingresos: evento.ingresosBrutos,
    })),
  );
  resaltarTitulos(porEvento);

  const porDia = libro.addWorksheet("Ventas por día");
  porDia.columns = [
    {
      header: "Fecha",
      key: "fecha",
      width: 14,
      style: { numFmt: FORMATO_FECHA },
    },
    { header: "Entradas vendidas", key: "vendidas", width: 20 },
  ];
  // El back no manda los días ordenados.
  const dias = [...metricas.ventasPorDia].sort((a, b) =>
    a.fecha.localeCompare(b.fecha),
  );
  porDia.addRows(
    dias.map((dia) => ({
      fecha: new Date(dia.fecha),
      vendidas: dia.entradasVendidas,
    })),
  );
  resaltarTitulos(porDia);

  return libro.xlsx.writeBuffer();
}

// Crea el archivo y hace que el navegador lo descargue.
export async function descargarExcelMetricas(metricas: MetricasOrganizador) {
  const contenido = await crearExcelMetricas(metricas);
  const url = URL.createObjectURL(new Blob([contenido], { type: TIPO_XLSX }));
  const hoy = new Date().toLocaleDateString("sv-SE"); // "2026-12-23"

  const enlace = document.createElement("a");
  enlace.href = url;
  enlace.download = `metricas-${hoy}.xlsx`;
  enlace.click();
  URL.revokeObjectURL(url);
}
