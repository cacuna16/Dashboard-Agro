"use client";

import { useMemo } from "react";
import { Lightbulb, TrendingUp, AlertTriangle } from "lucide-react";
import { Card } from "@/components/ui/card";
import { useDashboard } from "@/lib/state/dashboard-context";
import { generateInsights, type Insight } from "@/lib/analytics/insights";
import { cn } from "@/lib/cn";

const TONE_STYLES: Record<Insight["tone"], string> = {
  neutral: "border-border",
  positive: "border-positive/30 bg-positive/5",
  warning: "border-warning/30 bg-warning/5",
};

function ToneIcon({ tone }: { tone: Insight["tone"] }) {
  if (tone === "positive")
    return <TrendingUp className="h-4 w-4 shrink-0 text-positive" />;
  if (tone === "warning")
    return <AlertTriangle className="h-4 w-4 shrink-0 text-warning" />;
  return <Lightbulb className="h-4 w-4 shrink-0 text-accent" />;
}

export function InsightsPanel() {
  const { filtered } = useDashboard();
  const insights = useMemo(() => generateInsights(filtered), [filtered]);

  if (!insights.length) return null;

  return (
    <Card className="p-5">
      <div className="mb-3 flex items-center gap-2">
        <Lightbulb className="h-4 w-4 text-accent" />
        <h2 className="text-sm font-semibold tracking-tight">
          Insights automáticos
        </h2>
        <span className="text-xs text-muted-foreground">
          · recalculados con los filtros activos
        </span>
      </div>
      <div className="grid gap-2 md:grid-cols-2 xl:grid-cols-3">
        {insights.map((insight) => (
          <div
            key={insight.id}
            className={cn(
              "flex items-start gap-2.5 rounded-lg border p-3 text-sm transition-colors",
              TONE_STYLES[insight.tone],
            )}
          >
            <ToneIcon tone={insight.tone} />
            <p className="leading-snug text-foreground/90">{insight.text}</p>
          </div>
        ))}
      </div>
    </Card>
  );
}
