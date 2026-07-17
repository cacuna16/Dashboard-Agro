"use client";

import { useCallback, useEffect, useState } from "react";
import type { Filters } from "@/lib/types";
import { filtersToParams, paramsToFilters } from "@/lib/url-state";

export interface SavedView {
  id: string;
  name: string;
  query: string;
  createdAt: number;
}

const STORAGE_KEY = "agro-saved-views";

/** Persist named filter presets in localStorage. */
export function useSavedViews() {
  const [views, setViews] = useState<SavedView[]>([]);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) setViews(JSON.parse(raw) as SavedView[]);
    } catch {
      /* ignore malformed storage */
    }
  }, []);

  const persist = useCallback((next: SavedView[]) => {
    setViews(next);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  }, []);

  const save = useCallback(
    (name: string, filters: Filters) => {
      const view: SavedView = {
        id: crypto.randomUUID(),
        name,
        query: filtersToParams(filters).toString(),
        createdAt: Date.now(),
      };
      persist([view, ...views]);
      return view;
    },
    [views, persist],
  );

  const remove = useCallback(
    (id: string) => persist(views.filter((v) => v.id !== id)),
    [views, persist],
  );

  const toFilters = useCallback(
    (view: SavedView): Filters =>
      paramsToFilters(new URLSearchParams(view.query)),
    [],
  );

  return { views, save, remove, toFilters };
}
