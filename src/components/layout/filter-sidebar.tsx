"use client";

import { useState } from "react";
import { RotateCcw, Save, Bookmark, Trash2 } from "lucide-react";
import { useDashboard } from "@/lib/state/dashboard-context";
import { useUi } from "@/lib/state/ui-context";
import { useSavedViews } from "@/lib/hooks/use-saved-views";
import { MultiSelect } from "@/components/ui/multi-select";
import { TriToggle } from "@/components/ui/primitives";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Sheet } from "@/components/ui/sheet";
import { Input } from "@/components/ui/input";
import { activeFilterCount } from "@/lib/url-state";
import { QUALITY_ORDER } from "@/lib/analytics/aggregations";
import type { Filters, Range } from "@/lib/types";

/** Numeric min/max range control. */
function RangeInput({
  label,
  suffix,
  value,
  onChange,
}: {
  label: string;
  suffix?: string;
  value: Range;
  onChange: (r: Range) => void;
}) {
  return (
    <div className="space-y-1.5">
      <label className="text-xs font-medium text-muted-foreground">{label}</label>
      <div className="flex items-center gap-2">
        <Input
          type="number"
          inputMode="decimal"
          placeholder="Mín"
          value={value[0] ?? ""}
          onChange={(e) =>
            onChange([e.target.value === "" ? null : Number(e.target.value), value[1]])
          }
          className="h-8 text-xs"
        />
        <span className="text-xs text-muted-foreground">—</span>
        <Input
          type="number"
          inputMode="decimal"
          placeholder="Máx"
          value={value[1] ?? ""}
          onChange={(e) =>
            onChange([value[0], e.target.value === "" ? null : Number(e.target.value)])
          }
          className="h-8 text-xs"
        />
        {suffix && <span className="text-xs text-muted-foreground">{suffix}</span>}
      </div>
    </div>
  );
}

function FilterSection({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-3 border-t border-border pt-4 first:border-t-0 first:pt-0">
      <h4 className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
        {title}
      </h4>
      {children}
    </div>
  );
}

/** The reusable filter body (shared by the desktop rail and mobile sheet). */
export function FilterPanel() {
  const { facets, filters, patchFilters, resetFilters, filtered, all, setFilters } =
    useDashboard();
  const { views, save, remove, toFilters } = useSavedViews();
  const [viewName, setViewName] = useState("");
  const activeCount = activeFilterCount(filters);

  const set = (patch: Partial<Filters>) => patchFilters(patch);

  return (
    <div className="space-y-5 p-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="text-sm font-semibold">Filtros</span>
          {activeCount > 0 && <Badge variant="default">{activeCount}</Badge>}
        </div>
        <button
          onClick={resetFilters}
          disabled={activeCount === 0}
          className="inline-flex items-center gap-1 text-xs text-muted-foreground transition-colors hover:text-foreground disabled:opacity-40"
        >
          <RotateCcw className="h-3 w-3" /> Restablecer
        </button>
      </div>

      <p className="rounded-md bg-muted/50 px-3 py-2 text-xs text-muted-foreground">
        {filtered.length.toLocaleString("es-CO")} de {all.length.toLocaleString("es-CO")}{" "}
        empresas coinciden
      </p>

      <FilterSection title="Ubicación">
        <MultiSelect
          label="Departamento"
          options={facets.departments}
          selected={filters.departments}
          onChange={(v) => set({ departments: v })}
        />
        <MultiSelect
          label="Ciudad"
          options={facets.cities}
          selected={filters.cities}
          onChange={(v) => set({ cities: v })}
        />
      </FilterSection>

      <FilterSection title="Actividad">
        <MultiSelect
          label="Sector"
          options={facets.sectors}
          selected={filters.sectors}
          onChange={(v) => set({ sectors: v })}
        />
        <MultiSelect
          label="Actividad principal"
          options={facets.activitiesMain}
          selected={filters.activitiesMain}
          onChange={(v) => set({ activitiesMain: v })}
        />
      </FilterSection>

      <FilterSection title="Perfil de empresa">
        <MultiSelect
          label="Tamaño"
          options={facets.sizes}
          selected={filters.sizes}
          onChange={(v) => set({ sizes: v })}
          searchable={false}
        />
        <MultiSelect
          label="Estatus operacional"
          options={facets.statuses}
          selected={filters.statuses}
          onChange={(v) => set({ statuses: v })}
          searchable={false}
        />
        <MultiSelect
          label="Rango de empleados"
          options={facets.employeeBuckets}
          selected={filters.employeeBuckets}
          onChange={(v) => set({ employeeBuckets: v })}
          searchable={false}
        />
        <MultiSelect
          label="Año fiscal"
          options={facets.fiscalYears.map(([y, n]) => [String(y), n] as [string, number])}
          selected={filters.fiscalYears.map(String)}
          onChange={(v) => set({ fiscalYears: v.map(Number) })}
          searchable={false}
        />
      </FilterSection>

      <FilterSection title="Rangos financieros">
        <RangeInput
          label="Ingresos (COP MM)"
          value={filters.revenue}
          onChange={(r) => set({ revenue: r })}
        />
        <RangeInput
          label="EBIT (COP MM)"
          value={filters.ebit}
          onChange={(r) => set({ ebit: r })}
        />
        <RangeInput
          label="Margen EBIT"
          suffix="%"
          value={filters.margin}
          onChange={(r) => set({ margin: r })}
        />
        <RangeInput
          label="Cuota de mercado"
          suffix="%"
          value={filters.marketShare}
          onChange={(r) => set({ marketShare: r })}
        />
      </FilterSection>

      <FilterSection title="Calidad y gobierno">
        <div className="flex flex-wrap gap-1.5">
          {QUALITY_ORDER.map((q) => {
            const active = filters.qualityLevels.includes(q);
            return (
              <button
                key={q}
                onClick={() =>
                  set({
                    qualityLevels: active
                      ? filters.qualityLevels.filter((x) => x !== q)
                      : [...filters.qualityLevels, q],
                  })
                }
                className={`rounded-full border px-3 py-1 text-xs transition-colors ${
                  active
                    ? "border-transparent bg-primary text-primary-foreground"
                    : "border-border text-muted-foreground hover:text-foreground"
                }`}
              >
                {q}
              </button>
            );
          })}
        </div>
        <TriRow label="Auditado" value={filters.audited} onChange={(v) => set({ audited: v })} />
        <TriRow
          label="Consolidado"
          value={filters.consolidated}
          onChange={(v) => set({ consolidated: v })}
        />
      </FilterSection>

      <FilterSection title="Mercado de capitales">
        <TriRow label="Con Ticker" value={filters.hasTicker} onChange={(v) => set({ hasTicker: v })} />
        <TriRow label="Con ISIN" value={filters.hasIsin} onChange={(v) => set({ hasIsin: v })} />
        <TriRow label="Con LEI" value={filters.hasLei} onChange={(v) => set({ hasLei: v })} />
      </FilterSection>

      <FilterSection title="Vistas guardadas">
        <div className="flex gap-2">
          <Input
            value={viewName}
            onChange={(e) => setViewName(e.target.value)}
            placeholder="Nombre de la vista"
            className="h-8 text-xs"
          />
          <Button
            size="sm"
            variant="outline"
            disabled={!viewName.trim()}
            onClick={() => {
              save(viewName.trim(), filters);
              setViewName("");
            }}
          >
            <Save className="h-3.5 w-3.5" />
          </Button>
        </div>
        <div className="space-y-1">
          {views.length === 0 && (
            <p className="text-xs text-muted-foreground">
              Guarda combinaciones de filtros para reutilizarlas.
            </p>
          )}
          {views.map((v) => (
            <div
              key={v.id}
              className="flex items-center justify-between gap-2 rounded-md border border-border px-2.5 py-1.5"
            >
              <button
                onClick={() => setFilters(toFilters(v))}
                className="flex min-w-0 items-center gap-1.5 text-xs hover:text-accent"
              >
                <Bookmark className="h-3 w-3 shrink-0" />
                <span className="truncate">{v.name}</span>
              </button>
              <button
                onClick={() => remove(v.id)}
                className="shrink-0 text-muted-foreground hover:text-negative"
                aria-label="Eliminar vista"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
        </div>
      </FilterSection>
    </div>
  );
}

function TriRow({
  label,
  value,
  onChange,
}: {
  label: string;
  value: boolean | null;
  onChange: (v: boolean | null) => void;
}) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-xs text-muted-foreground">{label}</span>
      <TriToggle value={value} onChange={onChange} />
    </div>
  );
}

/** Desktop rail + mobile sheet wrapper. */
export function FilterSidebar() {
  const { filtersOpen, setFiltersOpen } = useUi();
  return (
    <>
      <aside className="hidden w-72 shrink-0 lg:block">
        <div className="sticky top-[4.5rem] max-h-[calc(100vh-5rem)] overflow-y-auto scrollbar-thin rounded-xl border border-border bg-card shadow-card">
          <FilterPanel />
        </div>
      </aside>

      <Sheet
        open={filtersOpen}
        onClose={() => setFiltersOpen(false)}
        side="left"
        widthClass="w-full sm:max-w-sm"
        title="Filtros"
      >
        <FilterPanel />
      </Sheet>
    </>
  );
}
