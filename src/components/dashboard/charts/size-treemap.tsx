"use client";

import { useMemo } from "react";
import { ResponsiveContainer, Tooltip, Treemap } from "recharts";
import { useDashboard } from "@/lib/state/dashboard-context";
import { sizeDistribution } from "@/lib/analytics/aggregations";
import { SIZE_COLORS } from "@/lib/palette";
import { ChartCard } from "../chart-card";
import { TooltipShell } from "../chart-tooltip";
import { formatCOPMillions, formatNumber, formatPercent } from "@/lib/format";

interface Node {
  name: string;
  size: number;
  revenue: number;
  ebit: number;
  fill: string;
  share: number;
}

export function SizeTreemap() {
  const { filtered } = useDashboard();
  const data = useMemo<Node[]>(() => {
    const buckets = sizeDistribution(filtered);
    const total = filtered.length || 1;
    return buckets
      .filter((b) => b.count > 0)
      .map((b) => ({
        name: b.name,
        size: b.count,
        revenue: b.revenue,
        ebit: b.ebit,
        fill: SIZE_COLORS[b.name] ?? "#94a3b8",
        share: b.count / total,
      }));
  }, [filtered]);

  return (
    <ChartCard
      title="Distribución por tamaño de empresa"
      description="Área proporcional al número de empresas"
      hint="Clasificación oficial por tamaño según ingresos y activos."
    >
      <ResponsiveContainer width="100%" height="100%">
        <Treemap
          data={data}
          dataKey="size"
          stroke="hsl(var(--surface))"
          content={<TreemapCell />}
          isAnimationActive
        >
          <Tooltip
            content={({ active, payload }) => {
              if (!active || !payload?.length) return null;
              const n = payload[0].payload as Node;
              return (
                <TooltipShell
                  title={n.name}
                  rows={[
                    {
                      label: "Empresas",
                      value: `${formatNumber(n.size)} (${formatPercent(n.share, 0)})`,
                      color: n.fill,
                    },
                    { label: "Ingresos", value: formatCOPMillions(n.revenue) },
                    { label: "EBIT", value: formatCOPMillions(n.ebit) },
                  ]}
                />
              );
            }}
          />
        </Treemap>
      </ResponsiveContainer>
    </ChartCard>
  );
}

/** Custom treemap tile with inline label when the tile is large enough. */
function TreemapCell(props: any) {
  const { x, y, width, height, name, fill, share } = props;
  const show = width > 60 && height > 34;
  return (
    <g>
      <rect
        x={x}
        y={y}
        width={width}
        height={height}
        rx={4}
        style={{ fill: fill ?? "#64748b", stroke: "hsl(var(--surface))", strokeWidth: 2 }}
      />
      {show && (
        <>
          <text x={x + 8} y={y + 20} fill="#fff" fontSize={12} fontWeight={600}>
            {name}
          </text>
          <text x={x + 8} y={y + 36} fill="#ffffffcc" fontSize={11}>
            {share !== undefined ? `${Math.round(share * 100)}%` : ""}
          </text>
        </>
      )}
    </g>
  );
}
