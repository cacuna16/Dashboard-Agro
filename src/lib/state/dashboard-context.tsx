"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { Company, Filters } from "@/lib/types";
import { EMPTY_FILTERS } from "@/lib/types";
import { getRepository } from "@/lib/data/repository";
import { applyFilters, buildFacets, type FacetCounts } from "@/lib/analytics/filters";
import { filtersToParams, paramsToFilters } from "@/lib/url-state";

interface DashboardContextValue {
  loading: boolean;
  error: string | null;
  all: Company[];
  filtered: Company[];
  facets: FacetCounts;
  filters: Filters;
  setFilters: (updater: Filters | ((prev: Filters) => Filters)) => void;
  patchFilters: (patch: Partial<Filters>) => void;
  resetFilters: () => void;
}

const DashboardContext = createContext<DashboardContextValue | null>(null);

const EMPTY_FACETS: FacetCounts = {
  departments: [],
  cities: [],
  sectors: [],
  activitiesMain: [],
  sizes: [],
  statuses: [],
  employeeBuckets: [],
  fiscalYears: [],
};

export function DashboardProvider({ children }: { children: ReactNode }) {
  const [all, setAll] = useState<Company[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filters, setFiltersState] = useState<Filters>(EMPTY_FILTERS);

  // Load the dataset once, and hydrate filters from the URL for shareable views.
  useEffect(() => {
    let active = true;
    getRepository()
      .getAll()
      .then((data) => {
        if (!active) return;
        setAll(data);
        const params = new URLSearchParams(window.location.search);
        if ([...params.keys()].length) {
          setFiltersState(paramsToFilters(params));
        }
      })
      .catch((e: unknown) => {
        if (active) setError(e instanceof Error ? e.message : "Error desconocido");
      })
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, []);

  const setFilters = useCallback(
    (updater: Filters | ((prev: Filters) => Filters)) => {
      setFiltersState((prev) =>
        typeof updater === "function" ? updater(prev) : updater,
      );
    },
    [],
  );

  const patchFilters = useCallback((patch: Partial<Filters>) => {
    setFiltersState((prev) => ({ ...prev, ...patch }));
  }, []);

  const resetFilters = useCallback(() => setFiltersState(EMPTY_FILTERS), []);

  // Keep the URL query string in sync so the current view is always shareable.
  useEffect(() => {
    if (loading) return;
    const params = filtersToParams(filters);
    const qs = params.toString();
    const url = qs ? `${window.location.pathname}?${qs}` : window.location.pathname;
    window.history.replaceState(null, "", url);
  }, [filters, loading]);

  const facets = useMemo(() => (all.length ? buildFacets(all) : EMPTY_FACETS), [all]);
  const filtered = useMemo(() => applyFilters(all, filters), [all, filters]);

  const value: DashboardContextValue = {
    loading,
    error,
    all,
    filtered,
    facets,
    filters,
    setFilters,
    patchFilters,
    resetFilters,
  };

  return (
    <DashboardContext.Provider value={value}>{children}</DashboardContext.Provider>
  );
}

export function useDashboard(): DashboardContextValue {
  const ctx = useContext(DashboardContext);
  if (!ctx) throw new Error("useDashboard debe usarse dentro de DashboardProvider");
  return ctx;
}
