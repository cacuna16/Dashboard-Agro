"use client";

import { useMemo, useState } from "react";
import { useDashboard } from "@/lib/state/dashboard-context";
import { marginBoxBySector, type BoxStats } from "@/lib/analytics/aggregations";
import { colorFor } from "@/lib/palette";
import { ChartCard } from "../chart-card";

/**
 * Horizontal boxplot of EBIT margin (%) by sector group. Rendered as bespoke
 * SVG — Recharts has no native boxplot — with whiskers at the 5th/95th
 * percentiles. Purely presentational; reads its stats from the analytics layer.
 */
export function MarginBoxplot() {
  const { filtered } = useDashboard();
  const boxes = useMemo(() => marginBoxBySector(filtered, 20), [filtered]);
  const [hover, setHover] = useState<BoxStats | null>(null);

  if (!boxes.length) {
    return (
      <ChartCard title="Margen EBIT por sector" bodyClass="h-[360px]">
        <div className="flex h-full items-center justify-center text-sm text-muted-foreground">
          Datos insuficientes para el boxplot en la selección actual.
        </div>
      </ChartCard>
    );
  }

  const allMin = Math.min(...boxes.map((b) => b.min));
  const allMax = Math.max(...boxes.map((b) => b.max));
  const domainMin = Math.min(0, Math.floor(allMin / 5) * 5);
  const domainMax = Math.ceil(allMax / 5) * 5;
  const span = domainMax - domainMin || 1;

  const rowH = 30;
  const labelW = 128;
  const x = (v: number) => labelW + ((v - domainMin) / span) * (1000 - labelW - 16);
  const height = boxes.length * rowH + 34;

  const gridValues = niceTicks(domainMin, domainMax);

  return (
    <ChartCard
      title="Margen EBIT por sector"
      description="Boxplot · bigotes en percentiles 5–95"
      hint="La caja abarca del cuartil 1 al 3; la línea central es la mediana. Se excluyen márgenes fuera de ±100% (ruido por ingresos casi nulos)."
      bodyClass="h-[360px]"
    >
      <div className="relative h-full w-full">
        <svg
          viewBox={`0 0 1000 ${height}`}
          preserveAspectRatio="xMidYMid meet"
          className="h-full w-full"
          onMouseLeave={() => setHover(null)}
        >
          {/* Gridlines */}
          {gridValues.map((v) => (
            <g key={v}>
              <line
                x1={x(v)}
                x2={x(v)}
                y1={16}
                y2={height - 18}
                stroke="hsl(var(--border))"
                strokeDasharray="3 3"
                opacity={0.6}
              />
              <text
                x={x(v)}
                y={height - 4}
                textAnchor="middle"
                fontSize={11}
                fill="hsl(var(--muted-foreground))"
              >
                {v}%
              </text>
            </g>
          ))}
          {/* Zero reference */}
          <line
            x1={x(0)}
            x2={x(0)}
            y1={16}
            y2={height - 18}
            stroke="hsl(var(--muted-foreground))"
            opacity={0.5}
          />

          {boxes.map((b, i) => {
            const cy = 24 + i * rowH;
            const color = colorFor(b.sector);
            return (
              <g
                key={b.sector}
                onMouseEnter={() => setHover(b)}
                className="cursor-default"
              >
                <text
                  x={labelW - 8}
                  y={cy + 4}
                  textAnchor="end"
                  fontSize={11}
                  fill="hsl(var(--foreground))"
                >
                  {truncate(b.sector, 18)}
                </text>
                {/* Whiskers */}
                <line x1={x(b.min)} x2={x(b.q1)} y1={cy} y2={cy} stroke={color} />
                <line x1={x(b.q3)} x2={x(b.max)} y1={cy} y2={cy} stroke={color} />
                <line x1={x(b.min)} x2={x(b.min)} y1={cy - 5} y2={cy + 5} stroke={color} />
                <line x1={x(b.max)} x2={x(b.max)} y1={cy - 5} y2={cy + 5} stroke={color} />
                {/* Box */}
                <rect
                  x={x(b.q1)}
                  y={cy - 9}
                  width={Math.max(1, x(b.q3) - x(b.q1))}
                  height={18}
                  rx={3}
                  fill={color}
                  fillOpacity={0.25}
                  stroke={color}
                />
                {/* Median */}
                <line
                  x1={x(b.median)}
                  x2={x(b.median)}
                  y1={cy - 9}
                  y2={cy + 9}
                  stroke={color}
                  strokeWidth={2}
                />
              </g>
            );
          })}
        </svg>
        {hover && (
          <div className="pointer-events-none absolute right-2 top-2 rounded-lg border border-border bg-surface/95 p-2.5 text-xs shadow-elevated backdrop-blur">
            <p className="mb-1 font-semibold">{hover.sector}</p>
            <p className="text-muted-foreground">
              Mediana <span className="tnum font-medium text-foreground">{hover.median.toFixed(1)}%</span>
            </p>
            <p className="text-muted-foreground">
              Q1–Q3{" "}
              <span className="tnum font-medium text-foreground">
                {hover.q1.toFixed(1)}% – {hover.q3.toFixed(1)}%
              </span>
            </p>
            <p className="text-muted-foreground">n = {hover.count}</p>
          </div>
        )}
      </div>
    </ChartCard>
  );
}

function truncate(s: string, n: number): string {
  return s.length > n ? `${s.slice(0, n - 1)}…` : s;
}

function niceTicks(min: number, max: number): number[] {
  const step = Math.max(5, Math.round((max - min) / 6 / 5) * 5);
  const ticks: number[] = [];
  for (let v = min; v <= max; v += step) ticks.push(v);
  return ticks;
}
