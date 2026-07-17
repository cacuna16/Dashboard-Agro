import type { Company, QualityLevel } from "@/lib/types";

export interface Kpis {
  total: number;
  totalRevenue: number;
  totalEbit: number;
  totalEmployees: number;
  avgMargin: number | null;
  avgMarketShare: number | null;
  departments: number;
  cities: number;
  auditedShare: number;
  aggregateMargin: number | null;
}

/** Headline metrics for the KPI row. */
export function computeKpis(companies: Company[]): Kpis {
  let totalRevenue = 0;
  let totalEbit = 0;
  let totalEmployees = 0;
  let marginSum = 0;
  let marginCount = 0;
  let shareSum = 0;
  let shareCount = 0;
  let audited = 0;
  const departments = new Set<string>();
  const cities = new Set<string>();

  for (const c of companies) {
    if (c.revenue !== null) totalRevenue += c.revenue;
    if (c.ebit !== null) totalEbit += c.ebit;
    if (c.employees !== null) totalEmployees += c.employees;
    if (c.ebitMargin !== null && Number.isFinite(c.ebitMargin)) {
      marginSum += c.ebitMargin;
      marginCount += 1;
    }
    if (c.marketShare !== null) {
      shareSum += c.marketShare;
      shareCount += 1;
    }
    if (c.audited) audited += 1;
    if (c.department) departments.add(c.department);
    if (c.city) cities.add(c.city);
  }

  return {
    total: companies.length,
    totalRevenue,
    totalEbit,
    totalEmployees,
    avgMargin: marginCount ? marginSum / marginCount : null,
    avgMarketShare: shareCount ? shareSum / shareCount : null,
    departments: departments.size,
    cities: cities.size,
    auditedShare: companies.length ? audited / companies.length : 0,
    aggregateMargin: totalRevenue !== 0 ? totalEbit / totalRevenue : null,
  };
}

export interface Bucket {
  name: string;
  count: number;
  revenue: number;
  ebit: number;
  employees: number;
}

/** Generic grouping with aggregated financials per key. */
export function groupBy(
  companies: Company[],
  key: (c: Company) => string | null,
): Bucket[] {
  const map = new Map<string, Bucket>();
  for (const c of companies) {
    const k = key(c);
    if (!k) continue;
    const b =
      map.get(k) ?? { name: k, count: 0, revenue: 0, ebit: 0, employees: 0 };
    b.count += 1;
    if (c.revenue !== null) b.revenue += c.revenue;
    if (c.ebit !== null) b.ebit += c.ebit;
    if (c.employees !== null) b.employees += c.employees;
    map.set(k, b);
  }
  return [...map.values()];
}

export function topN(buckets: Bucket[], n: number, by: keyof Bucket = "count"): Bucket[] {
  return [...buckets]
    .sort((a, b) => (b[by] as number) - (a[by] as number))
    .slice(0, n);
}

/** Fixed order for the company-size dimension. */
export const SIZE_ORDER = ["Grande", "Mediana", "Pequeña", "Micro", "Sin dato"];

export function sizeDistribution(companies: Company[]): Bucket[] {
  const buckets = groupBy(companies, (c) => c.size);
  return buckets.sort(
    (a, b) => SIZE_ORDER.indexOf(a.name) - SIZE_ORDER.indexOf(b.name),
  );
}

export const QUALITY_ORDER: QualityLevel[] = ["Buena", "Revisar", "Crítica"];

export function qualityDistribution(
  companies: Company[],
): { level: QualityLevel; count: number; share: number }[] {
  const counts: Record<QualityLevel, number> = {
    Buena: 0,
    Revisar: 0,
    Crítica: 0,
  };
  for (const c of companies) counts[c.qualityLevel] += 1;
  const total = companies.length || 1;
  return QUALITY_ORDER.map((level) => ({
    level,
    count: counts[level],
    share: counts[level] / total,
  }));
}

export function booleanSplit(
  companies: Company[],
  pick: (c: Company) => boolean,
  labels: [string, string],
): { name: string; value: number }[] {
  let yes = 0;
  for (const c of companies) if (pick(c)) yes += 1;
  return [
    { name: labels[0], value: yes },
    { name: labels[1], value: companies.length - yes },
  ];
}

/** Histogram bins over a numeric accessor, ignoring nulls and NaN. */
export function histogram(
  companies: Company[],
  pick: (c: Company) => number | null,
  binCount = 24,
  clampPercentile = 0.98,
): { label: string; count: number; from: number; to: number }[] {
  const values = companies
    .map(pick)
    .filter((v): v is number => v !== null && Number.isFinite(v))
    .sort((a, b) => a - b);
  if (!values.length) return [];
  // Clamp the long right tail so the distribution stays legible.
  const max = values[Math.floor((values.length - 1) * clampPercentile)];
  const min = Math.min(0, values[0]);
  const span = max - min || 1;
  const step = span / binCount;
  const bins = Array.from({ length: binCount }, (_, i) => ({
    from: min + i * step,
    to: min + (i + 1) * step,
    count: 0,
    label: "",
  }));
  for (const v of values) {
    const clamped = Math.min(Math.max(v, min), max - 1e-9);
    const idx = Math.min(binCount - 1, Math.floor((clamped - min) / step));
    bins[idx].count += 1;
  }
  return bins.map((b) => ({ ...b, label: shortRange(b.from, b.to) }));
}

function shortRange(from: number, to: number): string {
  const f = (n: number) =>
    Math.abs(n) >= 1000
      ? `${Math.round(n / 1000)}K`
      : `${Math.round(n)}`;
  return `${f(from)}–${f(to)}`;
}

export interface BoxStats {
  sector: string;
  min: number;
  q1: number;
  median: number;
  q3: number;
  max: number;
  count: number;
}

function quantile(sorted: number[], q: number): number {
  const pos = (sorted.length - 1) * q;
  const base = Math.floor(pos);
  const rest = pos - base;
  return sorted[base + 1] !== undefined
    ? sorted[base] + rest * (sorted[base + 1] - sorted[base])
    : sorted[base];
}

/**
 * Boxplot statistics for EBIT margin (in percentage points) by sector group.
 * Whiskers use the 5th/95th percentiles to keep extreme, low-revenue outliers
 * from flattening the distribution.
 */
export function marginBoxBySector(
  companies: Company[],
  minSamples = 15,
): BoxStats[] {
  const bySector = new Map<string, number[]>();
  for (const c of companies) {
    if (c.ebitMargin === null || !Number.isFinite(c.ebitMargin)) continue;
    const pts = c.ebitMargin * 100;
    // Discard nonsensical margins caused by near-zero revenue.
    if (pts < -100 || pts > 100) continue;
    const arr = bySector.get(c.sectorGroup) ?? [];
    arr.push(pts);
    bySector.set(c.sectorGroup, arr);
  }
  const result: BoxStats[] = [];
  for (const [sector, values] of bySector) {
    if (values.length < minSamples) continue;
    const sorted = values.sort((a, b) => a - b);
    result.push({
      sector,
      min: quantile(sorted, 0.05),
      q1: quantile(sorted, 0.25),
      median: quantile(sorted, 0.5),
      q3: quantile(sorted, 0.75),
      max: quantile(sorted, 0.95),
      count: sorted.length,
    });
  }
  return result.sort((a, b) => b.median - a.median);
}

export function median(values: number[]): number | null {
  if (!values.length) return null;
  const sorted = [...values].sort((a, b) => a - b);
  return quantile(sorted, 0.5);
}
