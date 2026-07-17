"use client";

import { useMemo } from "react";
import {
  CartesianGrid,
  ResponsiveContainer,
  Scatter,
  ScatterChart,
  Tooltip,
  XAxis,
  YAxis,
  ZAxis,
} from "recharts";
import { useDashboard } from "@/lib/state/dashboard-context";
import { useUi } from "@/lib/state/ui-context";
import { colorFor } from "@/lib/palette";
import { ChartCard } from "../chart-card";
import { TooltipShell } from "../chart-tooltip";
import {
  formatCOPMillions,
  formatNumber,
  formatPercentPoints,
} from "@/lib/format";
import type { Company } from "@/lib/types";

interface Point {
  x: number;
  y: number;
  z: number;
  company: Company;
}

/** Participación de mercado: cuota (%) vs ingresos, tamaño por empleados. */
export function MarketShareBubble() {
  const { filtered } = useDashboard();
  const { select } = useUi();

  const series = useMemo(() => {
    const withShare = filtered.filter(
      (c) => c.marketShare !== null && c.revenue !== null,
    );
    const byGroup = new Map<string, Point[]>();
    for (const c of withShare) {
      const p: Point = {
        x: c.revenue as number,
        y: c.marketShare as number,
        z: c.employees ?? 20,
        company: c,
      };
      const arr = byGroup.get(c.sectorGroup) ?? [];
      arr.push(p);
      byGroup.set(c.sectorGroup, arr);
    }
    return [...byGroup.entries()]
      .sort((a, b) => b[1].length - a[1].length)
      .map(([group, points]) => ({ group, points, color: colorFor(group) }));
  }, [filtered]);

  const empty = series.length === 0;

  return (
    <ChartCard
      title="Participación de mercado"
      description="Cuota (%) vs ingresos · tamaño por empleados"
      hint="Solo incluye empresas con cuota de mercado reportada."
      bodyClass="h-[420px]"
    >
      {empty ? (
        <EmptyHint />
      ) : (
        <ResponsiveContainer width="100%" height="100%">
          <ScatterChart margin={{ top: 12, right: 20, bottom: 28, left: 8 }}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis
              type="number"
              dataKey="x"
              name="Ingresos"
              tickFormatter={(v) => formatCOPMillions(v)}
              tick={{ fontSize: 11 }}
              tickLine={false}
              axisLine={false}
              label={{
                value: "Ingresos operativos (COP)",
                position: "insideBottom",
                offset: -14,
                fontSize: 11,
                fill: "hsl(var(--muted-foreground))",
              }}
            />
            <YAxis
              type="number"
              dataKey="y"
              name="Cuota"
              tickFormatter={(v) => `${v}%`}
              tick={{ fontSize: 11 }}
              tickLine={false}
              axisLine={false}
              width={48}
            />
            <ZAxis type="number" dataKey="z" range={[30, 600]} name="Empleados" />
            <Tooltip
              cursor={{ strokeDasharray: "3 3" }}
              content={({ active, payload }) => {
                if (!active || !payload?.length) return null;
                const c = (payload[0].payload as Point).company;
                return (
                  <TooltipShell
                    title={c.company ?? "—"}
                    rows={[
                      { label: "Sector", value: c.sectorGroup },
                      { label: "Cuota", value: formatPercentPoints(c.marketShare) },
                      { label: "Ingresos", value: formatCOPMillions(c.revenue) },
                      { label: "Empleados", value: formatNumber(c.employees) },
                    ]}
                  />
                );
              }}
            />
            {series.map((s) => (
              <Scatter
                key={s.group}
                name={s.group}
                data={s.points}
                fill={s.color}
                fillOpacity={0.6}
                onClick={(d: any) => {
                  const c = d?.payload?.company ?? d?.company;
                  if (c) select(c);
                }}
                cursor="pointer"
              />
            ))}
          </ScatterChart>
        </ResponsiveContainer>
      )}
    </ChartCard>
  );
}

function EmptyHint() {
  return (
    <div className="flex h-full items-center justify-center text-center text-sm text-muted-foreground">
      No hay empresas con cuota de mercado reportada en la selección actual.
    </div>
  );
}
