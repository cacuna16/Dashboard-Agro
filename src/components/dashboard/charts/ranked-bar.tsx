"use client";

import {
  Bar,
  BarChart,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { Bucket } from "@/lib/analytics/aggregations";
import { TooltipShell } from "../chart-tooltip";
import { formatCOPMillions, formatNumber } from "@/lib/format";

interface RankedBarProps {
  data: Bucket[];
  /** Which metric drives the bar length. */
  metric?: "count" | "revenue";
  color: string;
  onSelect?: (name: string) => void;
  activeNames?: string[];
}

/** Horizontal ranked bar chart with rich tooltip and optional click-to-filter. */
export function RankedBar({
  data,
  metric = "count",
  color,
  onSelect,
  activeNames = [],
}: RankedBarProps) {
  const dataKey = metric;

  return (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart
        data={data}
        layout="vertical"
        margin={{ top: 4, right: 16, left: 8, bottom: 4 }}
        barCategoryGap={3}
      >
        <XAxis type="number" hide />
        <YAxis
          type="category"
          dataKey="name"
          width={116}
          tickLine={false}
          axisLine={false}
          tick={{ fontSize: 11 }}
          interval={0}
        />
        <Tooltip
          cursor={{ fill: "hsl(var(--muted))", opacity: 0.4 }}
          content={({ active, payload }) => {
            if (!active || !payload?.length) return null;
            const b = payload[0].payload as Bucket;
            return (
              <TooltipShell
                title={b.name}
                rows={[
                  { label: "Empresas", value: formatNumber(b.count) },
                  { label: "Ingresos", value: formatCOPMillions(b.revenue) },
                  { label: "EBIT", value: formatCOPMillions(b.ebit) },
                ]}
                footer={onSelect ? "Clic para filtrar" : undefined}
              />
            );
          }}
        />
        <Bar
          dataKey={dataKey}
          radius={[0, 4, 4, 0]}
          cursor={onSelect ? "pointer" : undefined}
          onClick={(d: any) => {
            const name = d?.name ?? d?.payload?.name;
            if (name) onSelect?.(name);
          }}
          isAnimationActive
        >
          {data.map((d) => (
            <Cell
              key={d.name}
              fill={color}
              fillOpacity={
                activeNames.length && !activeNames.includes(d.name) ? 0.35 : 1
              }
            />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}
