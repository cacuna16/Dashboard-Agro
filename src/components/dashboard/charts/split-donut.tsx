"use client";

import { useMemo } from "react";
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import { useDashboard } from "@/lib/state/dashboard-context";
import { booleanSplit } from "@/lib/analytics/aggregations";
import { ChartCard } from "../chart-card";
import { TooltipShell } from "../chart-tooltip";
import { formatNumber, formatPercent } from "@/lib/format";
import type { Company } from "@/lib/types";

interface SplitDonutProps {
  title: string;
  description?: string;
  pick: (c: Company) => boolean;
  labels: [string, string];
  colors: [string, string];
}

/** Reusable yes/no donut (used for Auditadas and Consolidadas). */
export function SplitDonut({
  title,
  description,
  pick,
  labels,
  colors,
}: SplitDonutProps) {
  const { filtered } = useDashboard();
  const data = useMemo(() => booleanSplit(filtered, pick, labels), [filtered, pick, labels]);
  const total = data.reduce((s, d) => s + d.value, 0) || 1;

  return (
    <ChartCard title={title} description={description} bodyClass="h-56">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={data}
            dataKey="value"
            nameKey="name"
            innerRadius="58%"
            outerRadius="82%"
            paddingAngle={2}
            stroke="hsl(var(--surface))"
            strokeWidth={2}
          >
            {data.map((d, i) => (
              <Cell key={d.name} fill={colors[i]} />
            ))}
          </Pie>
          <Tooltip
            content={({ active, payload }) => {
              if (!active || !payload?.length) return null;
              const d = payload[0].payload as { name: string; value: number };
              return (
                <TooltipShell
                  title={d.name}
                  rows={[
                    {
                      label: "Empresas",
                      value: `${formatNumber(d.value)} (${formatPercent(d.value / total, 0)})`,
                    },
                  ]}
                />
              );
            }}
          />
          <text
            x="50%"
            y="46%"
            textAnchor="middle"
            className="fill-foreground"
            style={{ fontSize: 20, fontWeight: 600 }}
          >
            {formatPercent(data[0].value / total, 0)}
          </text>
          <text
            x="50%"
            y="58%"
            textAnchor="middle"
            className="fill-muted-foreground"
            style={{ fontSize: 11 }}
          >
            {labels[0]}
          </text>
        </PieChart>
      </ResponsiveContainer>
      <div className="-mt-4 flex justify-center gap-4">
        {data.map((d, i) => (
          <div key={d.name} className="flex items-center gap-1.5 text-xs">
            <span
              className="h-2.5 w-2.5 rounded-full"
              style={{ backgroundColor: colors[i] }}
            />
            <span className="text-muted-foreground">{d.name}</span>
            <span className="tnum font-medium">{formatNumber(d.value)}</span>
          </div>
        ))}
      </div>
    </ChartCard>
  );
}
