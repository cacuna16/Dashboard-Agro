import type { Company } from "@/lib/types";
import { computeKpis, groupBy, marginBoxBySector } from "./aggregations";
import { formatPercent } from "@/lib/format";

export interface Insight {
  id: string;
  text: string;
  tone: "neutral" | "positive" | "warning";
}

function pct(part: number, whole: number): number {
  return whole ? part / whole : 0;
}

/**
 * Derive strategy-oriented observations from the currently filtered universe.
 * These are the sort of headline read-outs a consulting team would lead with,
 * and they recompute whenever the active filters change.
 */
export function generateInsights(companies: Company[]): Insight[] {
  if (companies.length < 5) return [];
  const insights: Insight[] = [];
  const total = companies.length;
  const kpis = computeKpis(companies);

  // Geographic concentration (top 5 departments).
  const byDept = groupBy(companies, (c) => c.department).sort(
    (a, b) => b.count - a.count,
  );
  if (byDept.length >= 5) {
    const top5 = byDept.slice(0, 5).reduce((s, b) => s + b.count, 0);
    insights.push({
      id: "geo-concentration",
      text: `El ${formatPercent(pct(top5, total), 0)} de las empresas se concentra en cinco departamentos (${byDept
        .slice(0, 3)
        .map((b) => b.name)
        .join(", ")}…).`,
      tone: "neutral",
    });
  }

  // Audit coverage.
  const audited = companies.filter((c) => c.audited).length;
  insights.push({
    id: "audit-coverage",
    text: `Solo el ${formatPercent(pct(audited, total), 0)} cuenta con estados financieros auditados.`,
    tone: pct(audited, total) < 0.2 ? "warning" : "positive",
  });

  // Highest-margin sector (min sample guard inside).
  const boxes = marginBoxBySector(companies, 20);
  if (boxes.length) {
    const best = boxes[0];
    insights.push({
      id: "top-margin-sector",
      text: `El sector "${best.sector}" presenta el mayor margen EBIT mediano (${best.median.toFixed(1)}%).`,
      tone: "positive",
    });
  }

  // Revenue leader by department.
  const byDeptRev = [...byDept].sort((a, b) => b.revenue - a.revenue);
  if (byDeptRev.length && byDeptRev[0].revenue > 0) {
    insights.push({
      id: "revenue-hub",
      text: `${byDeptRev[0].name} concentra el mayor volumen de ingresos (${formatPercent(
        pct(byDeptRev[0].revenue, kpis.totalRevenue),
        0,
      )} del total).`,
      tone: "neutral",
    });
  }

  // EBIT contribution of large firms.
  const large = companies.filter((c) => c.size === "Grande");
  const largeEbit = large.reduce((s, c) => s + (c.ebit ?? 0), 0);
  const totalPositiveEbit = companies.reduce(
    (s, c) => s + Math.max(0, c.ebit ?? 0),
    0,
  );
  if (large.length && totalPositiveEbit > 0) {
    insights.push({
      id: "large-ebit",
      text: `Las empresas grandes (${formatPercent(pct(large.length, total), 0)} del universo) generan el ${formatPercent(
        pct(Math.max(0, largeEbit), totalPositiveEbit),
        0,
      )} del EBIT positivo.`,
      tone: "neutral",
    });
  }

  // Data-quality alert.
  const critical = companies.filter((c) => c.qualityLevel === "Crítica").length;
  if (critical > 0) {
    insights.push({
      id: "quality-alert",
      text: `El ${formatPercent(pct(critical, total), 0)} de los registros tiene calidad de dato crítica y requiere revisión antes de una decisión de inversión.`,
      tone: "warning",
    });
  }

  // Public-market footprint.
  const listed = companies.filter((c) => c.ticker || c.isin || c.lei).length;
  if (listed > 0) {
    insights.push({
      id: "public-footprint",
      text: `Apenas ${listed} ${listed === 1 ? "empresa cuenta" : "empresas cuentan"} con identificadores de mercado público (Ticker / ISIN / LEI): un mercado predominantemente privado.`,
      tone: "neutral",
    });
  }

  return insights;
}
