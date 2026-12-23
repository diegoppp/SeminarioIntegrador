"use client";

import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { VentasDelDia } from "@/features/organizer/types/metrics";

interface SalesByDayChartProps {
  ventasPorDia: VentasDelDia[];
}

const UN_DIA = 24 * 60 * 60 * 1000;


function completarDias(ventasPorDia: VentasDelDia[]): VentasDelDia[] {
  if (ventasPorDia.length === 0) return [];

  const vendidasPorFecha = new Map(
    ventasPorDia.map((dia) => [dia.fecha, dia.entradasVendidas]),
  );
  const fechas = [...vendidasPorFecha.keys()].sort();
  const primerDia = Date.parse(fechas[0]);
  const ultimoDia = Date.parse(fechas[fechas.length - 1]);

  const dias: VentasDelDia[] = [];
  for (let dia = primerDia; dia <= ultimoDia; dia += UN_DIA) {
    const fecha = new Date(dia).toISOString().slice(0, 10);
    dias.push({ fecha, entradasVendidas: vendidasPorFecha.get(fecha) ?? 0 });
  }
  return dias;
}

// "2026-12-23" pasa a "23/12"
function formatearFecha(fecha: string) {
  const [, mes, dia] = fecha.split("-");
  return `${dia}/${mes}`;
}

export default function SalesByDayChart({
  ventasPorDia,
}: SalesByDayChartProps) {
  const datos = completarDias(ventasPorDia);

  return (
    <section className="min-w-0 rounded-lg border border-border bg-card p-5">
      <h2 className="text-lg font-semibold">Entradas vendidas por día</h2>
      <p className="mb-4 text-sm text-muted-foreground">
        Todos tus eventos, solo ventas pagadas.
      </p>

      {datos.length === 0 ? (
        <p className="text-sm text-muted-foreground">
          Todavía no hay ventas para mostrar.
        </p>
      ) : (
        <ResponsiveContainer width="100%" height={280}>
          <LineChart data={datos} margin={{ top: 8, right: 16 }}>
            <CartesianGrid stroke="var(--border)" vertical={false} />
            <XAxis
              dataKey="fecha"
              tickFormatter={formatearFecha}
              tick={{ fill: "var(--muted-foreground)", fontSize: 12 }}
              stroke="var(--border)"
              tickLine={false}
              minTickGap={24}
            />
            <YAxis
              allowDecimals={false}
              tick={{ fill: "var(--muted-foreground)", fontSize: 12 }}
              axisLine={false}
              tickLine={false}
              width={40}
            />
            <Tooltip
              labelFormatter={(fecha) => formatearFecha(String(fecha))}
              contentStyle={{
                background: "var(--card)",
                border: "1px solid var(--border)",
                borderRadius: 8,
              }}
              itemStyle={{ color: "var(--foreground)" }}
              labelStyle={{ color: "var(--muted-foreground)" }}
              cursor={{ stroke: "var(--muted-foreground)" }}
            />
            <Line
              type="linear"
              dataKey="entradasVendidas"
              name="Entradas vendidas"
              stroke="#d97706"
              strokeWidth={2}
              // Con un solo día no hay línea que dibujar: mostramos el punto.
              dot={datos.length === 1 ? { r: 4, fill: "#d97706" } : false}
              activeDot={{ r: 5, stroke: "var(--card)", strokeWidth: 2 }}
            />
          </LineChart>
        </ResponsiveContainer>
      )}
    </section>
  );
}
