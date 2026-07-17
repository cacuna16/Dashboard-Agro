/**
 * Domain model for a single agroindustrial company.
 *
 * Field names are the normalized camelCase representation of the source
 * dataset (originally a Colombian corporate registry export). Monetary values
 * are expressed in COP millions unless noted otherwise.
 */
export interface Company {
  id: number;
  company: string | null;
  nit: string | null;
  /** Raw local sector label including its CIIU activity code. */
  sectorRaw: string | null;
  /** Broad, executive-friendly sector grouping derived from the CIIU code. */
  sectorGroup: string;
  activityMain: string | null;
  activitySecondary: string | null;
  city: string | null;
  department: string | null;
  status: string | null;
  fiscalYear: number | null;
  /** Operating revenue, COP millions. */
  revenue: number | null;
  /** EBIT, COP millions. */
  ebit: number | null;
  employees: number | null;
  employeeRange: string | null;
  /** Derived headcount bucket used for filtering and distribution charts. */
  employeeBucket: string;
  employeeYear: number | null;
  /** Market share, percentage points. */
  marketShare: number | null;
  uvt: number | null;
  revenueUvt: number | null;
  size: string;
  /** EBIT margin as a fraction (0.12 = 12%). */
  ebitMargin: number | null;
  dataQualityRaw: string | null;
  /** Traffic-light classification of data quality. */
  qualityLevel: QualityLevel;
  audited: boolean;
  consolidated: boolean;
  source: string | null;
  description: string | null;
  isin: string | null;
  lei: string | null;
  rup: string | null;
  ticker: string | null;
}

export type QualityLevel = "Buena" | "Revisar" | "Crítica";

export type CompanySize =
  | "Grande"
  | "Mediana"
  | "Pequeña"
  | "Micro"
  | "Sin dato";

/** Numeric range filter [min, max]; null means unbounded on that side. */
export type Range = [number | null, number | null];

export interface Filters {
  search: string;
  departments: string[];
  cities: string[];
  sectors: string[];
  activitiesMain: string[];
  sizes: string[];
  statuses: string[];
  employeeBuckets: string[];
  fiscalYears: number[];
  qualityLevels: QualityLevel[];
  audited: boolean | null;
  consolidated: boolean | null;
  hasTicker: boolean | null;
  hasIsin: boolean | null;
  hasLei: boolean | null;
  revenue: Range;
  ebit: Range;
  margin: Range;
  marketShare: Range;
}

export const EMPTY_FILTERS: Filters = {
  search: "",
  departments: [],
  cities: [],
  sectors: [],
  activitiesMain: [],
  sizes: [],
  statuses: [],
  employeeBuckets: [],
  fiscalYears: [],
  qualityLevels: [],
  audited: null,
  consolidated: null,
  hasTicker: null,
  hasIsin: null,
  hasLei: null,
  revenue: [null, null],
  ebit: [null, null],
  margin: [null, null],
  marketShare: [null, null],
};

export type SortKey =
  | "revenue"
  | "ebit"
  | "ebitMargin"
  | "employees"
  | "marketShare"
  | "company";

export interface SortState {
  key: SortKey;
  dir: "asc" | "desc";
}
