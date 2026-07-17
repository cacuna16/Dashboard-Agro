/**
 * Categorical palette for data-viz. Tuned for legibility against both light and
 * dark surfaces and to remain distinguishable for common colour-vision types.
 */
export const CATEGORICAL = [
  "#0ea5e9", // sky
  "#14b8a6", // teal
  "#6366f1", // indigo
  "#f59e0b", // amber
  "#ec4899", // pink
  "#84cc16", // lime
  "#8b5cf6", // violet
  "#ef4444", // red
  "#06b6d4", // cyan
  "#f97316", // orange
  "#22c55e", // green
  "#a855f7", // purple
];

/** Stable colour for a categorical key (hash into the palette). */
export function colorFor(key: string): string {
  let hash = 0;
  for (let i = 0; i < key.length; i++) {
    hash = (hash * 31 + key.charCodeAt(i)) >>> 0;
  }
  return CATEGORICAL[hash % CATEGORICAL.length];
}

export const SIZE_COLORS: Record<string, string> = {
  Grande: "#0369a1",
  Mediana: "#0ea5e9",
  Pequeña: "#38bdf8",
  Micro: "#bae6fd",
  "Sin dato": "#94a3b8",
};

export const QUALITY_COLORS = {
  Buena: "#16a34a",
  Revisar: "#f59e0b",
  Crítica: "#dc2626",
} as const;
