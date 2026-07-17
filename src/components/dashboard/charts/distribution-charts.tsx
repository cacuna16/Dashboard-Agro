"use client";

import { useMemo } from "react";
import { useDashboard } from "@/lib/state/dashboard-context";
import { groupBy, topN } from "@/lib/analytics/aggregations";
import { ChartCard } from "../chart-card";
import { RankedBar } from "./ranked-bar";

/** Empresas por departamento — click a bar to filter. */
export function DepartmentChart() {
  const { filtered, filters, patchFilters } = useDashboard();
  const data = useMemo(
    () => topN(groupBy(filtered, (c) => c.department), 15),
    [filtered],
  );
  const select = (name: string) => {
    const active = filters.departments.includes(name);
    patchFilters({
      departments: active
        ? filters.departments.filter((d) => d !== name)
        : [...filters.departments, name],
    });
  };
  return (
    <ChartCard
      title="Empresas por departamento"
      description="Top 15 · clic para filtrar"
      bodyClass="h-[380px]"
    >
      <RankedBar
        data={data}
        color="#0ea5e9"
        onSelect={select}
        activeNames={filters.departments}
      />
    </ChartCard>
  );
}

/** Top 20 ciudades por número de empresas. */
export function CityChart() {
  const { filtered, filters, patchFilters } = useDashboard();
  const data = useMemo(
    () => topN(groupBy(filtered, (c) => c.city), 20),
    [filtered],
  );
  const select = (name: string) => {
    const active = filters.cities.includes(name);
    patchFilters({
      cities: active
        ? filters.cities.filter((d) => d !== name)
        : [...filters.cities, name],
    });
  };
  return (
    <ChartCard
      title="Empresas por ciudad"
      description="Top 20 · clic para filtrar"
      bodyClass="h-[460px]"
    >
      <RankedBar
        data={data}
        color="#14b8a6"
        onSelect={select}
        activeNames={filters.cities}
      />
    </ChartCard>
  );
}

/** Empresas por sector (agrupación CIIU), ordenadas por ingresos. */
export function SectorChart() {
  const { filtered, filters, patchFilters } = useDashboard();
  const data = useMemo(
    () => topN(groupBy(filtered, (c) => c.sectorGroup), 12, "revenue"),
    [filtered],
  );
  const select = (name: string) => {
    const active = filters.sectors.includes(name);
    patchFilters({
      sectors: active
        ? filters.sectors.filter((d) => d !== name)
        : [...filters.sectors, name],
    });
  };
  return (
    <ChartCard
      title="Sectores por ingresos agregados"
      description="Agrupación CIIU · clic para filtrar"
      bodyClass="h-[380px]"
    >
      <RankedBar
        data={data}
        metric="revenue"
        color="#6366f1"
        onSelect={select}
        activeNames={filters.sectors}
      />
    </ChartCard>
  );
}
