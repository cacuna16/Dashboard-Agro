"use client";

import { useMemo } from "react";
import { GitCompare, X, Trash2 } from "lucide-react";
import { useDashboard } from "@/lib/state/dashboard-context";
import { useUi } from "@/lib/state/ui-context";
import { Sheet } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  formatCOPMillions,
  formatNumber,
  formatPercent,
  formatPercentPoints,
  orDash,
} from "@/lib/format";
import { cn } from "@/lib/cn";
import type { Company } from "@/lib/types";

interface MetricRow {
  label: string;
  value: (c: Company) => string;
  /** Raw number for best-value highlighting; higher is better unless inverted. */
  raw?: (c: Company) => number | null;
}

const METRICS: MetricRow[] = [
  { label: "Ingresos (COP)", value: (c) => formatCOPMillions(c.revenue), raw: (c) => c.revenue },
  { label: "EBIT (COP)", value: (c) => formatCOPMillions(c.ebit), raw: (c) => c.ebit },
  { label: "Margen EBIT", value: (c) => formatPercent(c.ebitMargin), raw: (c) => c.ebitMargin },
  { label: "Empleados", value: (c) => formatNumber(c.employees), raw: (c) => c.employees },
  { label: "Cuota de mercado", value: (c) => formatPercentPoints(c.marketShare), raw: (c) => c.marketShare },
  { label: "Sector", value: (c) => c.sectorGroup },
  { label: "Ciudad", value: (c) => orDash(c.city) },
  { label: "Departamento", value: (c) => orDash(c.department) },
  { label: "Tamaño", value: (c) => c.size },
  { label: "Año fiscal", value: (c) => (c.fiscalYear ? String(c.fiscalYear) : "—") },
  { label: "Ticker", value: (c) => orDash(c.ticker) },
  { label: "ISIN", value: (c) => orDash(c.isin) },
  { label: "LEI", value: (c) => orDash(c.lei) },
];

export function Comparator() {
  const { all } = useDashboard();
  const { compareIds, clearCompare, toggleCompare, compareOpen, setCompareOpen } = useUi();

  const companies = useMemo(
    () =>
      compareIds
        .map((id) => all.find((c) => c.id === id))
        .filter((c): c is Company => Boolean(c)),
    [compareIds, all],
  );

  if (compareIds.length === 0) return null;

  return (
    <>
      {/* Floating selection bar */}
      <div className="fixed inset-x-0 bottom-0 z-40 flex justify-center px-4 pb-4">
        <div className="glass flex max-w-3xl flex-wrap items-center gap-2 rounded-full border border-border px-3 py-2 shadow-elevated">
          <GitCompare className="ml-1 h-4 w-4 text-accent" />
          <div className="flex flex-wrap items-center gap-1.5">
            {companies.map((c) => (
              <Badge key={c.id} variant="muted" className="gap-1 pr-1">
                <span className="max-w-[120px] truncate">{c.company}</span>
                <button
                  onClick={() => toggleCompare(c.id)}
                  className="rounded-full p-0.5 hover:bg-background/60"
                  aria-label="Quitar"
                >
                  <X className="h-3 w-3" />
                </button>
              </Badge>
            ))}
          </div>
          <Button size="sm" onClick={() => setCompareOpen(true)}>
            Comparar {companies.length}
          </Button>
          <button
            onClick={clearCompare}
            className="rounded-full p-1.5 text-muted-foreground hover:bg-background/60"
            aria-label="Vaciar comparador"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      </div>

      <Sheet
        open={compareOpen}
        onClose={() => setCompareOpen(false)}
        widthClass="w-full sm:max-w-4xl"
        title="Comparador de empresas"
        description={`${companies.length} empresas · el mejor valor de cada métrica se resalta`}
      >
        <CompareTable companies={companies} onRemove={toggleCompare} />
      </Sheet>
    </>
  );
}

function CompareTable({
  companies,
  onRemove,
}: {
  companies: Company[];
  onRemove: (id: number) => void;
}) {
  return (
    <div className="overflow-x-auto scrollbar-thin p-5">
      <table className="w-full border-collapse text-sm">
        <thead>
          <tr>
            <th className="sticky left-0 z-10 bg-surface px-3 py-2 text-left text-xs font-medium text-muted-foreground">
              Métrica
            </th>
            {companies.map((c) => (
              <th key={c.id} className="min-w-[150px] px-3 py-2 text-left align-top">
                <div className="flex items-start justify-between gap-1">
                  <span className="text-sm font-semibold leading-tight">{c.company}</span>
                  <button
                    onClick={() => onRemove(c.id)}
                    className="shrink-0 rounded p-0.5 text-muted-foreground hover:bg-muted"
                    aria-label="Quitar"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
                <span className="text-xs text-muted-foreground">{orDash(c.city)}</span>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {METRICS.map((m) => {
            const best = bestIndex(companies, m);
            return (
              <tr key={m.label} className="border-t border-border/60">
                <td className="sticky left-0 z-10 bg-surface px-3 py-2.5 text-xs font-medium text-muted-foreground">
                  {m.label}
                </td>
                {companies.map((c, i) => (
                  <td
                    key={c.id}
                    className={cn(
                      "tnum px-3 py-2.5",
                      best === i && "font-semibold text-positive",
                    )}
                  >
                    {m.value(c)}
                  </td>
                ))}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

/** Index of the company with the highest raw value for a metric (if numeric). */
function bestIndex(companies: Company[], m: MetricRow): number | null {
  if (!m.raw) return null;
  let best: number | null = null;
  let bestVal = -Infinity;
  companies.forEach((c, i) => {
    const v = m.raw!(c);
    if (v !== null && v > bestVal) {
      bestVal = v;
      best = i;
    }
  });
  return best;
}
