"use client";

import { useMemo } from "react";
import {
  Building2,
  Coins,
  TrendingUp,
  Users,
  Percent,
  PieChart,
  MapPin,
  Building,
  type LucideIcon,
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { useDashboard } from "@/lib/state/dashboard-context";
import { computeKpis } from "@/lib/analytics/aggregations";
import {
  formatCOPMillions,
  formatNumber,
  formatPercent,
  formatPercentPoints,
} from "@/lib/format";
import { cn } from "@/lib/cn";

interface Kpi {
  label: string;
  value: string;
  icon: LucideIcon;
  accent?: boolean;
  sub?: string;
}

export function KpiCards() {
  const { filtered, all } = useDashboard();

  const items = useMemo<Kpi[]>(() => {
    const k = computeKpis(filtered);
    const share = all.length ? filtered.length / all.length : 1;
    return [
      {
        label: "Empresas",
        value: formatNumber(k.total),
        icon: Building2,
        sub: `${formatPercent(share, 0)} del universo`,
        accent: true,
      },
      {
        label: "Ingresos agregados",
        value: formatCOPMillions(k.totalRevenue),
        icon: Coins,
        sub: "COP",
      },
      {
        label: "EBIT agregado",
        value: formatCOPMillions(k.totalEbit),
        icon: TrendingUp,
        sub: `Margen ${formatPercent(k.aggregateMargin)}`,
      },
      {
        label: "Empleados",
        value: formatNumber(k.totalEmployees),
        icon: Users,
      },
      {
        label: "Margen EBIT prom.",
        value: formatPercent(k.avgMargin),
        icon: Percent,
      },
      {
        label: "Cuota mercado prom.",
        value: formatPercentPoints(k.avgMarketShare),
        icon: PieChart,
      },
      {
        label: "Departamentos",
        value: formatNumber(k.departments),
        icon: MapPin,
      },
      {
        label: "Ciudades",
        value: formatNumber(k.cities),
        icon: Building,
      },
    ];
  }, [filtered, all]);

  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-8">
      {items.map((kpi) => (
        <Card
          key={kpi.label}
          className={cn(
            "group relative overflow-hidden p-4 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-elevated",
            kpi.accent && "ring-1 ring-accent/30",
          )}
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-medium uppercase tracking-wide text-muted-foreground">
              {kpi.label}
            </span>
            <kpi.icon
              className={cn(
                "h-4 w-4 transition-colors",
                kpi.accent ? "text-accent" : "text-muted-foreground",
              )}
            />
          </div>
          <p className="tnum mt-2 text-xl font-semibold tracking-tight">
            {kpi.value}
          </p>
          {kpi.sub && (
            <p className="mt-0.5 text-[11px] text-muted-foreground">{kpi.sub}</p>
          )}
          <div
            className={cn(
              "absolute inset-x-0 bottom-0 h-0.5 origin-left scale-x-0 transition-transform duration-300 group-hover:scale-x-100",
              kpi.accent ? "bg-accent" : "bg-primary/40",
            )}
          />
        </Card>
      ))}
    </div>
  );
}
