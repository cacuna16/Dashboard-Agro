import { EMPTY_FILTERS, type Filters, type QualityLevel, type Range } from "./types";

/**
 * Compact, URL-safe (de)serialization of the filter state. Multi-selects are
 * pipe-joined; ranges are `min~max`. This powers both "share view via URL" and
 * saved views.
 */

function encList(values: (string | number)[]): string {
  return values.join("|");
}
function decList(value: string): string[] {
  return value ? value.split("|").filter(Boolean) : [];
}
function encRange(range: Range): string | null {
  if (range[0] === null && range[1] === null) return null;
  return `${range[0] ?? ""}~${range[1] ?? ""}`;
}
function decRange(value: string): Range {
  const [a, b] = value.split("~");
  return [a === "" || a === undefined ? null : Number(a), b === "" || b === undefined ? null : Number(b)];
}
function encTri(value: boolean | null): string | null {
  if (value === null) return null;
  return value ? "1" : "0";
}
function decTri(value: string): boolean | null {
  if (value === "1") return true;
  if (value === "0") return false;
  return null;
}

export function filtersToParams(filters: Filters): URLSearchParams {
  const p = new URLSearchParams();
  if (filters.search) p.set("q", filters.search);
  if (filters.departments.length) p.set("dep", encList(filters.departments));
  if (filters.cities.length) p.set("city", encList(filters.cities));
  if (filters.sectors.length) p.set("sec", encList(filters.sectors));
  if (filters.activitiesMain.length) p.set("act", encList(filters.activitiesMain));
  if (filters.sizes.length) p.set("size", encList(filters.sizes));
  if (filters.statuses.length) p.set("st", encList(filters.statuses));
  if (filters.employeeBuckets.length) p.set("emp", encList(filters.employeeBuckets));
  if (filters.fiscalYears.length) p.set("fy", encList(filters.fiscalYears));
  if (filters.qualityLevels.length) p.set("qa", encList(filters.qualityLevels));

  const tri: [keyof Filters, string][] = [
    ["audited", "aud"],
    ["consolidated", "con"],
    ["hasTicker", "tk"],
    ["hasIsin", "isin"],
    ["hasLei", "lei"],
  ];
  for (const [key, short] of tri) {
    const v = encTri(filters[key] as boolean | null);
    if (v !== null) p.set(short, v);
  }

  const ranges: [keyof Filters, string][] = [
    ["revenue", "rev"],
    ["ebit", "eb"],
    ["margin", "mg"],
    ["marketShare", "ms"],
  ];
  for (const [key, short] of ranges) {
    const v = encRange(filters[key] as Range);
    if (v) p.set(short, v);
  }
  return p;
}

export function paramsToFilters(p: URLSearchParams): Filters {
  return {
    ...EMPTY_FILTERS,
    search: p.get("q") ?? "",
    departments: decList(p.get("dep") ?? ""),
    cities: decList(p.get("city") ?? ""),
    sectors: decList(p.get("sec") ?? ""),
    activitiesMain: decList(p.get("act") ?? ""),
    sizes: decList(p.get("size") ?? ""),
    statuses: decList(p.get("st") ?? ""),
    employeeBuckets: decList(p.get("emp") ?? ""),
    fiscalYears: decList(p.get("fy") ?? "").map(Number),
    qualityLevels: decList(p.get("qa") ?? "") as QualityLevel[],
    audited: decTri(p.get("aud") ?? ""),
    consolidated: decTri(p.get("con") ?? ""),
    hasTicker: decTri(p.get("tk") ?? ""),
    hasIsin: decTri(p.get("isin") ?? ""),
    hasLei: decTri(p.get("lei") ?? ""),
    revenue: p.get("rev") ? decRange(p.get("rev")!) : [null, null],
    ebit: p.get("eb") ? decRange(p.get("eb")!) : [null, null],
    margin: p.get("mg") ? decRange(p.get("mg")!) : [null, null],
    marketShare: p.get("ms") ? decRange(p.get("ms")!) : [null, null],
  };
}

/** Count how many filter dimensions are active (for badges). */
export function activeFilterCount(filters: Filters): number {
  let n = 0;
  if (filters.search) n++;
  n += filters.departments.length ? 1 : 0;
  n += filters.cities.length ? 1 : 0;
  n += filters.sectors.length ? 1 : 0;
  n += filters.activitiesMain.length ? 1 : 0;
  n += filters.sizes.length ? 1 : 0;
  n += filters.statuses.length ? 1 : 0;
  n += filters.employeeBuckets.length ? 1 : 0;
  n += filters.fiscalYears.length ? 1 : 0;
  n += filters.qualityLevels.length ? 1 : 0;
  for (const k of ["audited", "consolidated", "hasTicker", "hasIsin", "hasLei"] as const) {
    if (filters[k] !== null) n++;
  }
  for (const k of ["revenue", "ebit", "margin", "marketShare"] as const) {
    if (filters[k][0] !== null || filters[k][1] !== null) n++;
  }
  return n;
}
