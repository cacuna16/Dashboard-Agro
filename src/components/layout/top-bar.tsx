"use client";

import { useState } from "react";
import { Moon, Sun, SlidersHorizontal, Download, Share2, Check, Sprout } from "lucide-react";
import { useTheme } from "@/lib/hooks/use-theme";
import { useDashboard } from "@/lib/state/dashboard-context";
import { useUi } from "@/lib/state/ui-context";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { GlobalSearch } from "./global-search";
import { downloadCsv } from "@/lib/export/csv";
import { activeFilterCount } from "@/lib/url-state";
import { formatNumber } from "@/lib/format";

export function TopBar() {
  const { theme, toggle } = useTheme();
  const { filtered, filters } = useDashboard();
  const { setFiltersOpen } = useUi();
  const [copied, setCopied] = useState(false);
  const activeCount = activeFilterCount(filters);

  const share = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      /* clipboard unavailable */
    }
  };

  return (
    <header className="sticky top-0 z-30 border-b border-border glass">
      <div className="mx-auto flex h-16 max-w-[1600px] items-center gap-3 px-4 lg:px-6">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary text-primary-foreground">
            <Sprout className="h-5 w-5" />
          </div>
          <div className="hidden sm:block">
            <h1 className="text-sm font-semibold leading-tight tracking-tight">
              Agro Colombia · Intelligence
            </h1>
            <p className="text-[11px] text-muted-foreground">
              Panorama del mercado agroindustrial
            </p>
          </div>
        </div>

        <div className="mx-auto hidden flex-1 justify-center px-4 md:flex">
          <GlobalSearch />
        </div>

        <div className="ml-auto flex items-center gap-1.5">
          <Button
            variant="outline"
            size="sm"
            className="lg:hidden"
            onClick={() => setFiltersOpen(true)}
          >
            <SlidersHorizontal className="h-4 w-4" />
            {activeCount > 0 && (
              <Badge variant="default" className="ml-1 px-1.5 py-0">
                {activeCount}
              </Badge>
            )}
          </Button>

          <Button
            variant="ghost"
            size="sm"
            onClick={() => downloadCsv(filtered)}
            title={`Exportar ${formatNumber(filtered.length)} empresas a CSV/Excel`}
          >
            <Download className="h-4 w-4" />
            <span className="hidden lg:inline">Exportar</span>
          </Button>

          <Button variant="ghost" size="sm" onClick={share} title="Copiar enlace de la vista">
            {copied ? <Check className="h-4 w-4 text-positive" /> : <Share2 className="h-4 w-4" />}
            <span className="hidden lg:inline">{copied ? "Copiado" : "Compartir"}</span>
          </Button>

          <Button variant="ghost" size="icon" onClick={toggle} aria-label="Cambiar tema">
            {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </Button>
        </div>
      </div>

      {/* Mobile search row */}
      <div className="border-t border-border px-4 py-2 md:hidden">
        <GlobalSearch />
      </div>
    </header>
  );
}
