"use client";

import { useRef, useState, type ReactNode } from "react";
import { Download, Info } from "lucide-react";
import { Card } from "@/components/ui/card";
import { exportSvgToPng } from "@/lib/export/png";
import { useTheme } from "@/lib/hooks/use-theme";
import { cn } from "@/lib/cn";

interface ChartCardProps {
  title: string;
  description?: string;
  hint?: string;
  children: ReactNode;
  className?: string;
  /** Height utility for the plotting area. */
  bodyClass?: string;
  actions?: ReactNode;
}

/** Consistent framing for every visualization, with one-click PNG export. */
export function ChartCard({
  title,
  description,
  hint,
  children,
  className,
  bodyClass = "h-72",
  actions,
}: ChartCardProps) {
  const bodyRef = useRef<HTMLDivElement>(null);
  const { theme } = useTheme();
  const [busy, setBusy] = useState(false);

  const handleExport = async () => {
    if (!bodyRef.current) return;
    setBusy(true);
    try {
      await exportSvgToPng(
        bodyRef.current,
        `${title.toLowerCase().replace(/\s+/g, "-")}.png`,
        theme === "dark" ? "#0b1120" : "#ffffff",
      );
    } catch {
      /* no-op: export best-effort */
    } finally {
      setBusy(false);
    }
  };

  return (
    <Card className={cn("group flex flex-col hover:shadow-elevated", className)}>
      <div className="flex items-start justify-between gap-3 p-5 pb-2">
        <div className="min-w-0">
          <div className="flex items-center gap-1.5">
            <h3 className="text-sm font-semibold tracking-tight">{title}</h3>
            {hint && (
              <span className="group relative inline-flex">
                <Info className="h-3.5 w-3.5 text-muted-foreground" />
                <span className="pointer-events-none absolute left-1/2 top-5 z-20 w-48 -translate-x-1/2 rounded-md border border-border bg-surface p-2 text-[11px] text-muted-foreground opacity-0 shadow-elevated transition-opacity group-hover:opacity-100">
                  {hint}
                </span>
              </span>
            )}
          </div>
          {description && (
            <p className="mt-0.5 text-xs text-muted-foreground">{description}</p>
          )}
        </div>
        <div className="flex items-center gap-1">
          {actions}
          <button
            onClick={handleExport}
            disabled={busy}
            aria-label="Exportar gráfico a PNG"
            className="rounded-md p-1.5 text-muted-foreground opacity-0 transition-all hover:bg-muted hover:text-foreground group-hover:opacity-100 disabled:opacity-40"
          >
            <Download className="h-4 w-4" />
          </button>
        </div>
      </div>
      <div ref={bodyRef} className={cn("w-full px-2 pb-3", bodyClass)}>
        {children}
      </div>
    </Card>
  );
}
