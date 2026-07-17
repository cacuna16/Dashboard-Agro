"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { ChevronDown, Search } from "lucide-react";
import { cn } from "@/lib/cn";
import { normalize } from "@/lib/analytics/filters";
import { Checkbox } from "./primitives";

interface MultiSelectProps {
  label: string;
  options: [string, number][];
  selected: string[];
  onChange: (values: string[]) => void;
  placeholder?: string;
  searchable?: boolean;
}

/** Searchable multi-select dropdown with option counts. */
export function MultiSelect({
  label,
  options,
  selected,
  onChange,
  placeholder = "Todos",
  searchable = true,
}: MultiSelectProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, [open]);

  const filtered = useMemo(() => {
    if (!query) return options.slice(0, 400);
    const q = normalize(query);
    return options.filter(([name]) => normalize(name).includes(q)).slice(0, 400);
  }, [options, query]);

  const toggle = (value: string) => {
    onChange(
      selected.includes(value)
        ? selected.filter((v) => v !== value)
        : [...selected, value],
    );
  };

  return (
    <div className="space-y-1.5" ref={ref}>
      <div className="flex items-center justify-between">
        <label className="text-xs font-medium text-muted-foreground">{label}</label>
        {selected.length > 0 && (
          <button
            className="text-[11px] text-accent hover:underline"
            onClick={() => onChange([])}
          >
            Limpiar
          </button>
        )}
      </div>
      <div className="relative">
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          className={cn(
            "flex h-9 w-full items-center justify-between gap-2 rounded-md border border-input bg-surface px-3 text-sm transition-colors hover:bg-muted",
          )}
        >
          <span className={cn("truncate", !selected.length && "text-muted-foreground")}>
            {selected.length
              ? `${selected.length} seleccionado${selected.length > 1 ? "s" : ""}`
              : placeholder}
          </span>
          <ChevronDown
            className={cn(
              "h-4 w-4 shrink-0 text-muted-foreground transition-transform",
              open && "rotate-180",
            )}
          />
        </button>

        {open && (
          <div className="absolute z-30 mt-1 w-full overflow-hidden rounded-md border border-border bg-surface shadow-elevated animate-fade-in">
            {searchable && (
              <div className="flex items-center gap-2 border-b border-border px-3 py-2">
                <Search className="h-3.5 w-3.5 text-muted-foreground" />
                <input
                  autoFocus
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Buscar…"
                  className="w-full bg-transparent text-sm outline-none placeholder:text-muted-foreground"
                />
              </div>
            )}
            <div className="max-h-60 overflow-y-auto scrollbar-thin p-1">
              {filtered.length === 0 && (
                <p className="px-2 py-3 text-center text-xs text-muted-foreground">
                  Sin coincidencias
                </p>
              )}
              {filtered.map(([name, count]) => (
                <Checkbox
                  key={name}
                  label={name}
                  count={count}
                  checked={selected.includes(name)}
                  onChange={() => toggle(name)}
                />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
