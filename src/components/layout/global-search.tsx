"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Search, X } from "lucide-react";
import { useDashboard } from "@/lib/state/dashboard-context";
import { useUi } from "@/lib/state/ui-context";
import { normalize } from "@/lib/analytics/filters";
import { Badge } from "@/components/ui/badge";
import { formatCOPMillions } from "@/lib/format";

/** Global search across company, NIT, city, ticker, activity and description. */
export function GlobalSearch() {
  const { all } = useDashboard();
  const { select } = useUi();
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  const results = useMemo(() => {
    const q = normalize(query.trim());
    if (q.length < 2) return [];
    return all
      .filter((c) => {
        const hay = [c.company, c.nit, c.city, c.ticker, c.activityMain]
          .filter(Boolean)
          .map((v) => normalize(v as string))
          .join(" ");
        return hay.includes(q);
      })
      .slice(0, 8);
  }, [all, query]);

  return (
    <div className="relative w-full max-w-md" ref={ref}>
      <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
      <input
        value={query}
        onChange={(e) => {
          setQuery(e.target.value);
          setOpen(true);
        }}
        onFocus={() => setOpen(true)}
        placeholder="Buscar empresa, NIT, ciudad, ticker…"
        className="h-9 w-full rounded-full border border-input bg-surface pl-9 pr-9 text-sm shadow-sm transition-colors placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      />
      {query && (
        <button
          onClick={() => {
            setQuery("");
            setOpen(false);
          }}
          className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
          aria-label="Limpiar búsqueda"
        >
          <X className="h-4 w-4" />
        </button>
      )}

      {open && results.length > 0 && (
        <div className="absolute z-40 mt-1.5 w-full overflow-hidden rounded-lg border border-border bg-surface shadow-elevated animate-fade-in">
          {results.map((c) => (
            <button
              key={c.id}
              onClick={() => {
                select(c);
                setOpen(false);
              }}
              className="flex w-full items-center justify-between gap-3 px-3 py-2 text-left transition-colors hover:bg-muted"
            >
              <div className="min-w-0">
                <div className="truncate text-sm font-medium">{c.company}</div>
                <div className="truncate text-xs text-muted-foreground">
                  {c.city ?? "—"} · {c.sectorGroup}
                </div>
              </div>
              <div className="flex shrink-0 items-center gap-2">
                {c.ticker && (
                  <Badge variant="outline" className="px-1 py-0">
                    {c.ticker}
                  </Badge>
                )}
                <span className="tnum text-xs text-muted-foreground">
                  {formatCOPMillions(c.revenue)}
                </span>
              </div>
            </button>
          ))}
        </div>
      )}
      {open && query.trim().length >= 2 && results.length === 0 && (
        <div className="absolute z-40 mt-1.5 w-full rounded-lg border border-border bg-surface p-4 text-center text-sm text-muted-foreground shadow-elevated">
          Sin resultados para “{query}”.
        </div>
      )}
    </div>
  );
}
