/**
 * Locale-aware formatting helpers (Colombian Spanish). All monetary inputs are
 * expressed in COP millions to match the source dataset.
 */

const numberEs = new Intl.NumberFormat("es-CO", { maximumFractionDigits: 0 });
const decimalEs = new Intl.NumberFormat("es-CO", {
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
});

/** Compact currency in COP, taking a value already expressed in millions. */
export function formatCOPMillions(millions: number | null | undefined): string {
  if (millions === null || millions === undefined || Number.isNaN(millions)) {
    return "—";
  }
  const abs = Math.abs(millions);
  const sign = millions < 0 ? "-" : "";
  // Value is in millions: 1e6 millions = 1 billón COP (10^12).
  if (abs >= 1_000_000) return `${sign}$${decimalEs.format(abs / 1_000_000)} B`;
  if (abs >= 1_000) return `${sign}$${decimalEs.format(abs / 1_000)} MM`;
  return `${sign}$${numberEs.format(abs)} M`;
}

/** Full COP figure with thousands separators, from a millions value. */
export function formatCOPFull(millions: number | null | undefined): string {
  if (millions === null || millions === undefined || Number.isNaN(millions)) {
    return "—";
  }
  return `$${numberEs.format(Math.round(millions))} millones COP`;
}

export function formatNumber(value: number | null | undefined): string {
  if (value === null || value === undefined || Number.isNaN(value)) return "—";
  return numberEs.format(value);
}

export function formatCompact(value: number | null | undefined): string {
  if (value === null || value === undefined || Number.isNaN(value)) return "—";
  const abs = Math.abs(value);
  const sign = value < 0 ? "-" : "";
  if (abs >= 1_000_000) return `${sign}${decimalEs.format(abs / 1_000_000)}M`;
  if (abs >= 1_000) return `${sign}${decimalEs.format(abs / 1_000)}K`;
  return `${sign}${numberEs.format(abs)}`;
}

/** Format an EBIT-margin fraction (0.12) as a percentage string. */
export function formatPercent(
  fraction: number | null | undefined,
  digits = 1,
): string {
  if (fraction === null || fraction === undefined || Number.isNaN(fraction)) {
    return "—";
  }
  return `${(fraction * 100).toLocaleString("es-CO", {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  })}%`;
}

/** Format a value that is already a percentage (e.g. market share of 3.71). */
export function formatPercentPoints(
  points: number | null | undefined,
  digits = 2,
): string {
  if (points === null || points === undefined || Number.isNaN(points)) {
    return "—";
  }
  return `${points.toLocaleString("es-CO", {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  })}%`;
}

export function orDash(value: string | null | undefined): string {
  return value && value.trim() ? value : "—";
}
