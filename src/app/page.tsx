"use client";

import { AlertCircle } from "lucide-react";
import { useDashboard } from "@/lib/state/dashboard-context";
import { TopBar } from "@/components/layout/top-bar";
import { FilterSidebar } from "@/components/layout/filter-sidebar";
import { KpiCards } from "@/components/dashboard/kpi-cards";
import { InsightsPanel } from "@/components/dashboard/insights-panel";
import { RankingTable } from "@/components/dashboard/ranking-table";
import { CompanyDrawer } from "@/components/dashboard/company-drawer";
import { Comparator } from "@/components/dashboard/comparator";
import { SectorLegend } from "@/components/dashboard/sector-legend";
import { SizeTreemap } from "@/components/dashboard/charts/size-treemap";
import {
  DepartmentChart,
  CityChart,
  SectorChart,
} from "@/components/dashboard/charts/distribution-charts";
import { RevenueEbitScatter } from "@/components/dashboard/charts/revenue-ebit-scatter";
import { MarketShareBubble } from "@/components/dashboard/charts/market-share-bubble";
import { MarginBoxplot } from "@/components/dashboard/charts/margin-boxplot";
import { RevenueHistogram } from "@/components/dashboard/charts/revenue-histogram";
import { SplitDonut } from "@/components/dashboard/charts/split-donut";
import { QualityTraffic } from "@/components/dashboard/charts/quality-traffic";
import { Skeleton } from "@/components/ui/primitives";

export default function DashboardPage() {
  const { loading, error } = useDashboard();

  return (
    <div className="min-h-screen bg-background">
      <TopBar />

      <div className="mx-auto flex max-w-[1600px] gap-6 px-4 py-6 lg:px-6">
        <FilterSidebar />

        <main className="min-w-0 flex-1 space-y-6">
          {error ? (
            <ErrorState message={error} />
          ) : loading ? (
            <LoadingState />
          ) : (
            <>
              <KpiCards />
              <InsightsPanel />

              {/* Row 1 — market structure */}
              <section className="grid gap-4 lg:grid-cols-2">
                <SizeTreemap />
                <SectorChart />
              </section>

              {/* Row 2 — geography */}
              <section className="grid gap-4 lg:grid-cols-2">
                <DepartmentChart />
                <CityChart />
              </section>

              {/* Row 3 — positioning (color-coded by sector) */}
              <section className="space-y-2">
                <SectorLegend />
                <div className="grid gap-4 lg:grid-cols-2">
                  <RevenueEbitScatter />
                  <MarketShareBubble />
                </div>
              </section>

              {/* Row 4 — profitability & distribution */}
              <section className="grid gap-4 lg:grid-cols-2">
                <MarginBoxplot />
                <RevenueHistogram />
              </section>

              {/* Row 5 — governance & data quality */}
              <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                <SplitDonut
                  title="Empresas auditadas"
                  description="Cobertura de auditoría externa"
                  pick={(c) => c.audited}
                  labels={["Auditadas", "No auditadas"]}
                  colors={["#16a34a", "#cbd5e1"]}
                />
                <SplitDonut
                  title="Empresas consolidadas"
                  description="Estados consolidados vs. individuales"
                  pick={(c) => c.consolidated}
                  labels={["Consolidadas", "Individuales"]}
                  colors={["#6366f1", "#cbd5e1"]}
                />
                <QualityTraffic />
              </section>

              {/* Ranking */}
              <RankingTable />

              <footer className="pb-24 pt-2 text-center text-xs text-muted-foreground">
                Fuente: registro corporativo agroindustrial · Cifras en COP
                millones salvo indicación · Dashboard con fines analíticos.
              </footer>
            </>
          )}
        </main>
      </div>

      <CompanyDrawer />
      <Comparator />
    </div>
  );
}

function LoadingState() {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 xl:grid-cols-8">
        {Array.from({ length: 8 }).map((_, i) => (
          <Skeleton key={i} className="h-24" />
        ))}
      </div>
      <Skeleton className="h-28" />
      <div className="grid gap-4 lg:grid-cols-2">
        <Skeleton className="h-72" />
        <Skeleton className="h-72" />
      </div>
      <Skeleton className="h-96" />
    </div>
  );
}

function ErrorState({ message }: { message: string }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 rounded-xl border border-negative/30 bg-negative/5 p-12 text-center">
      <AlertCircle className="h-8 w-8 text-negative" />
      <p className="text-sm font-medium">No se pudo cargar el dataset</p>
      <p className="max-w-md text-xs text-muted-foreground">{message}</p>
    </div>
  );
}
