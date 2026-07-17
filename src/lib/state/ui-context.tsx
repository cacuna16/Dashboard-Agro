"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { Company } from "@/lib/types";

export const MAX_COMPARE = 5;

interface UiContextValue {
  selected: Company | null;
  select: (c: Company | null) => void;

  compareIds: number[];
  toggleCompare: (id: number) => void;
  clearCompare: () => void;
  isComparing: (id: number) => boolean;
  compareOpen: boolean;
  setCompareOpen: (open: boolean) => void;

  filtersOpen: boolean;
  setFiltersOpen: (open: boolean) => void;
}

const UiContext = createContext<UiContextValue | null>(null);

export function UiProvider({ children }: { children: ReactNode }) {
  const [selected, setSelected] = useState<Company | null>(null);
  const [compareIds, setCompareIds] = useState<number[]>([]);
  const [compareOpen, setCompareOpen] = useState(false);
  const [filtersOpen, setFiltersOpen] = useState(false);

  const toggleCompare = useCallback((id: number) => {
    setCompareIds((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id);
      if (prev.length >= MAX_COMPARE) return prev; // cap at MAX_COMPARE
      return [...prev, id];
    });
  }, []);

  const clearCompare = useCallback(() => setCompareIds([]), []);
  const isComparing = useCallback(
    (id: number) => compareIds.includes(id),
    [compareIds],
  );

  const value = useMemo<UiContextValue>(
    () => ({
      selected,
      select: setSelected,
      compareIds,
      toggleCompare,
      clearCompare,
      isComparing,
      compareOpen,
      setCompareOpen,
      filtersOpen,
      setFiltersOpen,
    }),
    [
      selected,
      compareIds,
      toggleCompare,
      clearCompare,
      isComparing,
      compareOpen,
      filtersOpen,
    ],
  );

  return <UiContext.Provider value={value}>{children}</UiContext.Provider>;
}

export function useUi(): UiContextValue {
  const ctx = useContext(UiContext);
  if (!ctx) throw new Error("useUi debe usarse dentro de UiProvider");
  return ctx;
}
