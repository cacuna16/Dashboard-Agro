"use client";

import { useMemo } from "react";
import { useDashboard } from "@/lib/state/dashboard-context";
import { colorFor } from "@/lib/palette";

/** Compact colour key for the sector groups present in the current selection. */
export function SectorLegend() {
  const { filtered } = useDashboard();
  const groups = useMemo(() => {
    const set = new Set<string>();
    for (const c of filtered) set.add(c.sectorGroup);
    return [...set].sort();
  }, [filtered]);

  if (!groups.length) return null;

  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
      {groups.map((g) => (
        <span key={g} className="flex items-center gap-1.5 text-xs text-muted-foreground">
          <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: colorFor(g) }} />
          {g}
        </span>
      ))}
    </div>
  );
}
