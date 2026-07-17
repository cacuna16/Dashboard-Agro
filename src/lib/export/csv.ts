import type { Company } from "@/lib/types";

/** Columns exported to CSV, in order, with human-readable headers. */
const COLUMNS: { key: keyof Company; label: string }[] = [
  { key: "company", label: "Compañía" },
  { key: "nit", label: "NIT" },
  { key: "sectorGroup", label: "Sector" },
  { key: "sectorRaw", label: "Sector (Local)" },
  { key: "activityMain", label: "Actividad principal" },
  { key: "city", label: "Ciudad" },
  { key: "department", label: "Departamento" },
  { key: "status", label: "Estatus operacional" },
  { key: "fiscalYear", label: "Año fiscal" },
  { key: "revenue", label: "Ingresos (COP MM)" },
  { key: "ebit", label: "EBIT (COP MM)" },
  { key: "ebitMargin", label: "Margen EBIT" },
  { key: "employees", label: "Empleados" },
  { key: "marketShare", label: "Cuota de mercado (%)" },
  { key: "size", label: "Tamaño" },
  { key: "audited", label: "Auditado" },
  { key: "consolidated", label: "Consolidado" },
  { key: "qualityLevel", label: "Calidad del dato" },
  { key: "ticker", label: "Ticker" },
  { key: "isin", label: "ISIN" },
  { key: "lei", label: "LEI" },
];

function escape(value: unknown): string {
  if (value === null || value === undefined) return "";
  const s = String(value);
  return /[",\n;]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

/** Serialize companies to CSV text (Excel-compatible, `;` delimited). */
export function toCsv(companies: Company[]): string {
  const header = COLUMNS.map((c) => c.label).join(";");
  const rows = companies.map((c) =>
    COLUMNS.map((col) => escape(c[col.key])).join(";"),
  );
  return [header, ...rows].join("\r\n");
}

/** Trigger a client-side download of the companies as a CSV file. */
export function downloadCsv(companies: Company[], filename = "empresas-agro.csv") {
  // UTF-8 BOM so Excel renders accents correctly.
  const blob = new Blob(["﻿" + toCsv(companies)], {
    type: "text/csv;charset=utf-8;",
  });
  triggerDownload(blob, filename);
}

export function triggerDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
