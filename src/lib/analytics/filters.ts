import type { Company, Filters, Range } from "@/lib/types";

/** Normalize text for accent-insensitive, case-insensitive matching. */
export function normalize(value: string): string {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

function inRange(value: number | null, [min, max]: Range): boolean {
  if (min === null && max === null) return true;
  if (value === null || Number.isNaN(value)) return false;
  if (min !== null && value < min) return false;
  if (max !== null && value > max) return false;
  return true;
}

function matchesSearch(company: Company, needle: string): boolean {
  if (!needle) return true;
  const q = normalize(needle.trim());
  if (!q) return true;
  const haystack = [
    company.company,
    company.nit,
    company.city,
    company.ticker,
    company.activityMain,
    company.sectorRaw,
    company.description,
  ]
    .filter(Boolean)
    .map((v) => normalize(v as string))
    .join(" ");
  return haystack.includes(q);
}

/** Apply the full filter set to the company universe. */
export function applyFilters(companies: Company[], filters: Filters): Company[] {
  return companies.filter((c) => {
    if (!matchesSearch(c, filters.search)) return false;

    if (filters.departments.length && !filters.departments.includes(c.department ?? ""))
      return false;
    if (filters.cities.length && !filters.cities.includes(c.city ?? "")) return false;
    if (filters.sectors.length && !filters.sectors.includes(c.sectorGroup)) return false;
    if (
      filters.activitiesMain.length &&
      !filters.activitiesMain.includes(c.activityMain ?? "")
    )
      return false;
    if (filters.sizes.length && !filters.sizes.includes(c.size)) return false;
    if (filters.statuses.length && !filters.statuses.includes(c.status ?? ""))
      return false;
    if (
      filters.employeeBuckets.length &&
      !filters.employeeBuckets.includes(c.employeeBucket)
    )
      return false;
    if (
      filters.fiscalYears.length &&
      (c.fiscalYear === null || !filters.fiscalYears.includes(c.fiscalYear))
    )
      return false;
    if (
      filters.qualityLevels.length &&
      !filters.qualityLevels.includes(c.qualityLevel)
    )
      return false;

    if (filters.audited !== null && c.audited !== filters.audited) return false;
    if (filters.consolidated !== null && c.consolidated !== filters.consolidated)
      return false;

    if (filters.hasTicker !== null && Boolean(c.ticker) !== filters.hasTicker)
      return false;
    if (filters.hasIsin !== null && Boolean(c.isin) !== filters.hasIsin) return false;
    if (filters.hasLei !== null && Boolean(c.lei) !== filters.hasLei) return false;

    if (!inRange(c.revenue, filters.revenue)) return false;
    if (!inRange(c.ebit, filters.ebit)) return false;
    // Margin range is expressed in percentage points in the UI.
    if (
      !inRange(
        c.ebitMargin === null ? null : c.ebitMargin * 100,
        filters.margin,
      )
    )
      return false;
    if (!inRange(c.marketShare, filters.marketShare)) return false;

    return true;
  });
}

export interface FacetCounts {
  departments: [string, number][];
  cities: [string, number][];
  sectors: [string, number][];
  activitiesMain: [string, number][];
  sizes: [string, number][];
  statuses: [string, number][];
  employeeBuckets: [string, number][];
  fiscalYears: [number, number][];
}

function tally<T extends string | number>(
  companies: Company[],
  pick: (c: Company) => T | null,
): [T, number][] {
  const map = new Map<T, number>();
  for (const c of companies) {
    const key = pick(c);
    if (key === null || key === "" || key === undefined) continue;
    map.set(key, (map.get(key) ?? 0) + 1);
  }
  return [...map.entries()].sort((a, b) => b[1] - a[1]);
}

/** Build the available filter facets (with counts) from the full universe. */
export function buildFacets(companies: Company[]): FacetCounts {
  return {
    departments: tally(companies, (c) => c.department),
    cities: tally(companies, (c) => c.city),
    sectors: tally(companies, (c) => c.sectorGroup),
    activitiesMain: tally(companies, (c) => c.activityMain),
    sizes: tally(companies, (c) => c.size),
    statuses: tally(companies, (c) => c.status),
    employeeBuckets: tally(companies, (c) => c.employeeBucket),
    fiscalYears: tally(companies, (c) => c.fiscalYear) as [number, number][],
  };
}
