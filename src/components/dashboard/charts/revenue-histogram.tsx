"use client";

import { useMemo } from "react";
import {
  Bar,
  BarChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { useDashboard } from "@/lib/state/dashboard-context";
import { histogram } from "@/lib/analytics/aggregations";
import { ChartCard } from "../chart-card";
import { TooltipShell } from "../chart-tooltip";
import { formatNumber } from "@/lib/format";

/** Distribución de ingresos operativos (histograma, cola derecha recortada). */
export function RevenueHistogram() {
  const { filtered } = useDashboard();
  const bins = useMemo(
    () => histogram(filtered, (c) => c.revenue, 22, 0.97),
    [filtered],
  );

  return (
    <ChartCard
      title="Distribución de ingresos"
      description="Histograma · COP millones (percentil 97 recortado)"
      hint="El eje se recorta al percentil 97 para que la mayoría de empresas —pymes— sea legible frente a los grandes atípicos."
      bodyClass="h-72"
    >
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={bins} margin={{ top: 8, right: 12, bottom: 4, left: 0 }}>
          <XAxis
            dataKey="label"
            tick={{ fontSize: 9 }}
            tickLine={false}
            axisLine={false}
            interval={2}
          />
          <YAxis tick={{ fontSize: 11 }} tickLine={false} axisLine={false} width={36} />
          <Tooltip
            cursor={{ fill: "hsl(var(--muted))", opacity: 0.4 }}
            content={({ active, payload }) => {
              if (!active || !payload?.length) return null;
              const b = payload[0].payload as { label: string; count: number };
              return (
                <TooltipShell
                  title={`Ingresos ${b.label} (COP MM)`}
                  rows={[{ label: "Empresas", value: formatNumber(b.count) }]}
                />
              );
            }}
          />
          <Bar dataKey="count" fill="#0ea5e9" radius={[3, 3, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </ChartCard>
  );
}
