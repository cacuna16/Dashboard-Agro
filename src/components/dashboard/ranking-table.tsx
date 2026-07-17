"use client";

import { useMemo, useState } from "react";
import { ArrowDown, ArrowUp, ArrowUpDown, Download, GitCompare } from "lucide-react";
import { useDashboard } from "@/lib/state/dashboard-context";
import { useUi } from "@/lib/state/ui-context";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { downloadCsv } from "@/lib/export/csv";
import {
  formatCOPMillions,
  formatNumber,
  formatPercent,
  formatPercentPoints,
} from "@/lib/format";
import { QUALITY_COLORS } from "@/lib/palette";
import { cn } from "@/lib/cn";
import type { Company, SortKey, SortState } from "@/lib/types";

const COLUMNS: {
  key: SortKey;
  label: string;
  align?: "right";
  render: (c: Company) => React.ReactNode;
}[] = [
  { key: "revenue", label: "Ingresos", align: "right", render: (c) => formatCOPMillions(c.revenue) },
  { key: "ebit", label: "EBIT", align: "right", render: (c) => formatCOPMillions(c.ebit) },
  {
    key: "ebitMargin",
    label: "Margen",
    align: "right",
    render: (c) => (
      <span className={cn(c.ebitMargin !== null && c.ebitMargin < 0 && "text-negative")}>
        {formatPercent(c.ebitMargin)}
      </span>
    ),
  },
  { key: "employees", label: "Empleados", align: "right", render: (c) => formatNumber(c.employees) },
  {
    key: "marketShare",
    label: "Cuota",
    align: "right",
    render: (c) => formatPercentPoints(c.marketShare),
  },
];

function sortCompanies(companies: Company[], sort: SortState): Company[] {
  const dir = sort.dir === "asc" ? 1 : -1;
  return [...companies].sort((a, b) => {
    const av = a[sort.key];
    const bv = b[sort.key];
    if (sort.key === "company") {
      return String(av ?? "").localeCompare(String(bv ?? "")) * dir;
    }
    const an = av === null || av === undefined ? -Infinity : (av as number);
    const bn = bv === null || bv === undefined ? -Infinity : (bv as number);
    return (an - bn) * dir;
  });
}

export function RankingTable() {
  const { filtered } = useDashboard();
  const { select, toggleCompare, isComparing } = useUi();
  const [sort, setSort] = useState<SortState>({ key: "revenue", dir: "desc" });

  const rows = useMemo(
    () => sortCompanies(filtered, sort).slice(0, 100),
    [filtered, sort],
  );

  const toggleSort = (key: SortKey) =>
    setSort((prev) =>
      prev.key === key
        ? { key, dir: prev.dir === "desc" ? "asc" : "desc" }
        : { key, dir: "desc" },
    );

  return (
    <Card>
      <div className="flex flex-wrap items-center justify-between gap-3 p-5 pb-3">
        <div>
          <h3 className="text-sm font-semibold tracking-tight">
            Ranking · Top 100 empresas
          </h3>
          <p className="mt-0.5 text-xs text-muted-foreground">
            {formatNumber(filtered.length)} empresas en la selección · ordena por
            cualquier columna
          </p>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={() => downloadCsv(rows, "ranking-top100.csv")}
        >
          <Download className="h-4 w-4" /> Exportar
        </Button>
      </div>
      <CardContent className="p-0">
        <div className="overflow-x-auto scrollbar-thin">
          <table className="w-full min-w-[720px] border-collapse text-sm">
            <thead>
              <tr className="border-y border-border bg-muted/40 text-xs text-muted-foreground">
                <th className="w-10 px-3 py-2.5 text-left font-medium">#</th>
                <SortHeader
                  label="Compañía"
                  active={sort.key === "company"}
                  dir={sort.dir}
                  onClick={() => toggleSort("company")}
                  className="text-left"
                />
                <th className="px-3 py-2.5 text-left font-medium">Sector</th>
                {COLUMNS.map((col) => (
                  <SortHeader
                    key={col.key}
                    label={col.label}
                    active={sort.key === col.key}
                    dir={sort.dir}
                    onClick={() => toggleSort(col.key)}
                    className="text-right"
                  />
                ))}
                <th className="px-3 py-2.5 text-center font-medium">Cal.</th>
                <th className="w-10 px-2 py-2.5 text-center font-medium">
                  <GitCompare className="mx-auto h-3.5 w-3.5" />
                </th>
              </tr>
            </thead>
            <tbody>
              {rows.map((c, i) => (
                <tr
                  key={c.id}
                  onClick={() => select(c)}
                  className="cursor-pointer border-b border-border/60 transition-colors hover:bg-muted/50"
                >
                  <td className="tnum px-3 py-2 text-xs text-muted-foreground">{i + 1}</td>
                  <td className="max-w-[220px] px-3 py-2">
                    <div className="truncate font-medium">{c.company ?? "—"}</div>
                    <div className="truncate text-xs text-muted-foreground">
                      {c.city ?? "—"}
                      {c.ticker && (
                        <Badge variant="outline" className="ml-1.5 px-1 py-0">
                          {c.ticker}
                        </Badge>
                      )}
                    </div>
                  </td>
                  <td className="px-3 py-2">
                    <Badge variant="muted">{c.sectorGroup}</Badge>
                  </td>
                  {COLUMNS.map((col) => (
                    <td
                      key={col.key}
                      className={cn("tnum px-3 py-2", col.align === "right" && "text-right")}
                    >
                      {col.render(c)}
                    </td>
                  ))}
                  <td className="px-3 py-2 text-center">
                    <span
                      className="mx-auto block h-2.5 w-2.5 rounded-full"
                      style={{ backgroundColor: QUALITY_COLORS[c.qualityLevel] }}
                      title={c.qualityLevel}
                    />
                  </td>
                  <td className="px-2 py-2 text-center" onClick={(e) => e.stopPropagation()}>
                    <input
                      type="checkbox"
                      className="h-4 w-4 cursor-pointer accent-accent"
                      checked={isComparing(c.id)}
                      onChange={() => toggleCompare(c.id)}
                      aria-label={`Comparar ${c.company ?? ""}`}
                    />
                  </td>
                </tr>
              ))}
              {rows.length === 0 && (
                <tr>
                  <td colSpan={10} className="py-12 text-center text-sm text-muted-foreground">
                    No hay empresas que cumplan los filtros seleccionados.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  );
}

function SortHeader({
  label,
  active,
  dir,
  onClick,
  className,
}: {
  label: string;
  active: boolean;
  dir: "asc" | "desc";
  onClick: () => void;
  className?: string;
}) {
  return (
    <th className={cn("px-3 py-2.5 font-medium", className)}>
      <button
        onClick={onClick}
        className={cn(
          "inline-flex items-center gap-1 transition-colors hover:text-foreground",
          className?.includes("text-right") && "flex-row-reverse",
          active && "text-foreground",
        )}
      >
        {label}
        {active ? (
          dir === "desc" ? (
            <ArrowDown className="h-3 w-3" />
          ) : (
            <ArrowUp className="h-3 w-3" />
          )
        ) : (
          <ArrowUpDown className="h-3 w-3 opacity-40" />
        )}
      </button>
    </th>
  );
}
