"use client";

import { useMemo } from "react";
import { useDashboard } from "@/lib/state/dashboard-context";
import { qualityDistribution } from "@/lib/analytics/aggregations";
import { QUALITY_COLORS } from "@/lib/palette";
import { Card } from "@/components/ui/card";
import { formatNumber, formatPercent } from "@/lib/format";
import type { QualityLevel } from "@/lib/types";

const META: Record<
  QualityLevel,
  { label: string; hint: string }
> = {
  Buena: { label: "Buena", hint: "Datos financieros consistentes y vigentes" },
  Revisar: { label: "Revisar", hint: "Datos desactualizados (años anteriores)" },
  Crítica: { label: "Crítica", hint: "Ingresos nulos/negativos o sin dato" },
};

/** Data-quality traffic light: Buena / Revisar / Crítica. */
export function QualityTraffic() {
  const { filtered, patchFilters, filters } = useDashboard();
  const dist = useMemo(() => qualityDistribution(filtered), [filtered]);

  const toggle = (level: QualityLevel) => {
    const active = filters.qualityLevels.includes(level);
    patchFilters({
      qualityLevels: active
        ? filters.qualityLevels.filter((q) => q !== level)
        : [...filters.qualityLevels, level],
    });
  };

  return (
    <Card className="flex flex-col p-5">
      <h3 className="text-sm font-semibold tracking-tight">Calidad del dato</h3>
      <p className="mt-0.5 text-xs text-muted-foreground">
        Semáforo · clic para filtrar
      </p>
      <div className="mt-4 flex gap-3">
        {dist.map((d) => {
          const color = QUALITY_COLORS[d.level];
          const active = filters.qualityLevels.includes(d.level);
          return (
            <button
              key={d.level}
              onClick={() => toggle(d.level)}
              className={`group flex flex-1 flex-col items-center gap-2 rounded-lg border p-3 text-center transition-all hover:-translate-y-0.5 ${
                active ? "border-transparent ring-2" : "border-border"
              }`}
              style={active ? { borderColor: color, boxShadow: `0 0 0 1px ${color}` } : undefined}
              title={META[d.level].hint}
            >
              <span
                className="h-8 w-8 rounded-full ring-4 ring-offset-2 ring-offset-card transition-transform group-hover:scale-110"
                style={{ backgroundColor: color, boxShadow: `0 0 12px ${color}66` }}
              />
              <span className="tnum text-lg font-semibold">
                {formatPercent(d.share, 0)}
              </span>
              <span className="text-xs font-medium">{META[d.level].label}</span>
              <span className="tnum text-[11px] text-muted-foreground">
                {formatNumber(d.count)}
              </span>
            </button>
          );
        })}
      </div>
    </Card>
  );
}
