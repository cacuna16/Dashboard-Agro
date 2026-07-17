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
  ReferenceLine,
} from "recharts";
import { useDashboard } from "@/lib/state/dashboard-context";
import { useUi } from "@/lib/state/ui-context";
import { colorFor } from "@/lib/palette";
import { ChartCard } from "../chart-card";
import { TooltipShell } from "../chart-tooltip";
import { formatCOPMillions, formatNumber, formatPercent } from "@/lib/format";
import type { Company } from "@/lib/types";

interface Point {
  x: number;
  y: number;
  z: number;
  company: Company;
}

export function RevenueEbitScatter() {
  const { filtered } = useDashboard();
  const { select } = useUi();

  const series = useMemo(() => {
    const withData = filtered.filter(
      (c) => c.revenue !== null && c.ebit !== null && c.revenue > 0,
    );
    // Cap the long right tail so the cloud stays readable, keep the largest 900.
    const sorted = [...withData].sort((a, b) => (b.revenue ?? 0) - (a.revenue ?? 0));
    const capped = sorted.slice(0, 900);
    const byGroup = new Map<string, Point[]>();
    for (const c of capped) {
      const p: Point = {
        x: c.revenue as number,
        y: c.ebit as number,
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

  return (
    <ChartCard
      title="Ingresos vs EBIT"
      description="Cada punto es una empresa · color por sector · tamaño por empleados"
      hint="Se muestran las 900 empresas de mayor ingreso para mantener la legibilidad. Clic en un punto para ver el detalle."
      bodyClass="h-[420px]"
    >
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
            name="EBIT"
            tickFormatter={(v) => formatCOPMillions(v)}
            tick={{ fontSize: 11 }}
            tickLine={false}
            axisLine={false}
            width={64}
          />
          <ZAxis type="number" dataKey="z" range={[24, 520]} name="Empleados" />
          <ReferenceLine y={0} stroke="hsl(var(--border))" />
          <Tooltip
            cursor={{ strokeDasharray: "3 3" }}
            content={({ active, payload }) => {
              if (!active || !payload?.length) return null;
              const p = payload[0].payload as Point;
              const c = p.company;
              return (
                <TooltipShell
                  title={c.company ?? "—"}
                  rows={[
                    { label: "Sector", value: c.sectorGroup },
                    { label: "Ingresos", value: formatCOPMillions(c.revenue) },
                    { label: "EBIT", value: formatCOPMillions(c.ebit) },
                    { label: "Margen", value: formatPercent(c.ebitMargin) },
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
              fillOpacity={0.62}
              onClick={(d: any) => {
                const c = d?.payload?.company ?? d?.company;
                if (c) select(c);
              }}
              cursor="pointer"
            />
          ))}
        </ScatterChart>
      </ResponsiveContainer>
    </ChartCard>
  );
}
