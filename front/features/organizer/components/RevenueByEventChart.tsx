"use client";

import {
  Bar,
  BarChart,
  LabelList,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { formatPrice } from "@/lib/utils";
import type { EventoMetrica } from "@/features/organizer/types/metrics";

interface RevenueByEventChartProps {
  eventos: EventoMetrica[];
}

const MAXIMO_EVENTOS = 8;
const ALTO_POR_EVENTO = 48;


function acortarNombre(nombre: string) {
  return nombre.length > 18 ? `${nombre.slice(0, 17)}…` : nombre;
}

export default function RevenueByEventChart({
  eventos,
}: RevenueByEventChartProps) {
  
  const datos = [...eventos]
    .filter((evento) => evento.ingresosBrutos > 0)
    .sort((a, b) => b.ingresosBrutos - a.ingresosBrutos)
    .slice(0, MAXIMO_EVENTOS);
  const nombrePorId = new Map(
    datos.map((evento) => [evento.eventoId, evento.nombre]),
  );

  return (
    <section className="min-w-0 rounded-lg border border-border bg-card p-5">
      <h2 className="text-lg font-semibold">Ingresos por evento</h2>
      <p className="mb-4 text-sm text-muted-foreground">
        De mayor a menor (hasta {MAXIMO_EVENTOS} eventos), solo ventas pagadas.
      </p>

      {datos.length === 0 ? (
        <p className="text-sm text-muted-foreground">
          Todavía no hay ingresos para mostrar.
        </p>
      ) : (
        <ResponsiveContainer
          width="100%"
          height={datos.length * ALTO_POR_EVENTO}
        >
          <BarChart data={datos} layout="vertical" margin={{ right: 90 }}>
            <XAxis type="number" hide />
            {/* Usamos el id y no el nombre, porque puede haber dos eventos
                que se llamen igual. */}
            <YAxis
              type="category"
              dataKey="eventoId"
              tickFormatter={(id) => acortarNombre(nombrePorId.get(id) ?? "")}
              tick={{ fill: "var(--muted-foreground)", fontSize: 12 }}
              stroke="var(--border)"
              tickLine={false}
              width={130}
            />
            <Tooltip
              labelFormatter={(id) => nombrePorId.get(Number(id)) ?? ""}
              formatter={(valor) => formatPrice(Number(valor))}
              contentStyle={{
                background: "var(--card)",
                border: "1px solid var(--border)",
                borderRadius: 8,
              }}
              itemStyle={{ color: "var(--foreground)" }}
              labelStyle={{ color: "var(--muted-foreground)" }}
              cursor={{ fill: "var(--muted)" }}
            />
            <Bar
              dataKey="ingresosBrutos"
              name="Ingresos"
              fill="#d97706"
              barSize={20}
              radius={[0, 4, 4, 0]}
            >
              <LabelList
                dataKey="ingresosBrutos"
                position="right"
                formatter={(valor) => formatPrice(Number(valor))}
                fill="var(--foreground)"
                fontSize={12}
              />
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      )}
    </section>
  );
}
