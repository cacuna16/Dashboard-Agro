"use client";

import type { ReactNode } from "react";

interface Row {
  label: string;
  value: ReactNode;
  color?: string;
}

/** Shared, theme-aware tooltip body for Recharts custom tooltips. */
export function TooltipShell({
  title,
  rows,
  footer,
}: {
  title: ReactNode;
  rows: Row[];
  footer?: ReactNode;
}) {
  return (
    <div className="min-w-[160px] rounded-lg border border-border bg-surface/95 p-3 shadow-elevated backdrop-blur">
      <p className="mb-2 max-w-[240px] truncate text-xs font-semibold">{title}</p>
      <div className="space-y-1">
        {rows.map((r, i) => (
          <div key={i} className="flex items-center justify-between gap-4 text-xs">
            <span className="flex items-center gap-1.5 text-muted-foreground">
              {r.color && (
                <span
                  className="h-2 w-2 rounded-full"
                  style={{ backgroundColor: r.color }}
                />
              )}
              {r.label}
            </span>
            <span className="tnum font-medium">{r.value}</span>
          </div>
        ))}
      </div>
      {footer && (
        <p className="mt-2 border-t border-border pt-1.5 text-[11px] text-muted-foreground">
          {footer}
        </p>
      )}
    </div>
  );
}
