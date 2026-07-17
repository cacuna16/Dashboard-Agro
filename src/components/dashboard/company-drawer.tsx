"use client";

import {
  Building2,
  MapPin,
  Users,
  Coins,
  TrendingUp,
  Percent,
  GitCompare,
  ShieldCheck,
  FileText,
  type LucideIcon,
} from "lucide-react";
import { useUi } from "@/lib/state/ui-context";
import { Sheet } from "@/components/ui/sheet";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/primitives";
import { QUALITY_COLORS } from "@/lib/palette";
import {
  formatCOPFull,
  formatCOPMillions,
  formatNumber,
  formatPercent,
  formatPercentPoints,
  orDash,
} from "@/lib/format";
import type { Company } from "@/lib/types";

export function CompanyDrawer() {
  const { selected, select, toggleCompare, isComparing } = useUi();
  const c = selected;

  return (
    <Sheet
      open={Boolean(c)}
      onClose={() => select(null)}
      widthClass="w-full sm:max-w-lg"
      title={c?.company ?? ""}
      description={c ? `${orDash(c.city)} · NIT ${orDash(c.nit)}` : undefined}
    >
      {c && <DrawerBody c={c} onCompare={() => toggleCompare(c.id)} comparing={isComparing(c.id)} />}
    </Sheet>
  );
}

function DrawerBody({
  c,
  onCompare,
  comparing,
}: {
  c: Company;
  onCompare: () => void;
  comparing: boolean;
}) {
  return (
    <div className="space-y-6 p-5">
      {/* Status chips */}
      <div className="flex flex-wrap items-center gap-2">
        <Badge variant="muted">{c.sectorGroup}</Badge>
        <Badge variant="outline">{c.size}</Badge>
        <Badge variant={c.status === "Operacional" ? "positive" : "warning"}>
          {orDash(c.status)}
        </Badge>
        {c.audited && (
          <Badge variant="positive">
            <ShieldCheck className="h-3 w-3" /> Auditado
          </Badge>
        )}
        {c.consolidated && <Badge variant="default">Consolidado</Badge>}
        <span
          className="ml-auto inline-flex items-center gap-1.5 text-xs text-muted-foreground"
          title={`Calidad del dato: ${c.qualityLevel}`}
        >
          <span
            className="h-2.5 w-2.5 rounded-full"
            style={{ backgroundColor: QUALITY_COLORS[c.qualityLevel] }}
          />
          {c.qualityLevel}
        </span>
      </div>

      <Button
        variant={comparing ? "accent" : "outline"}
        size="sm"
        className="w-full"
        onClick={onCompare}
      >
        <GitCompare className="h-4 w-4" />
        {comparing ? "Quitar del comparador" : "Añadir al comparador"}
      </Button>

      {/* KPI tiles */}
      <div className="grid grid-cols-2 gap-3">
        <MetricTile icon={Coins} label="Ingresos operativos" value={formatCOPMillions(c.revenue)} sub="COP" />
        <MetricTile icon={TrendingUp} label="EBIT" value={formatCOPMillions(c.ebit)} sub="COP" />
        <MetricTile icon={Percent} label="Margen EBIT" value={formatPercent(c.ebitMargin)} />
        <MetricTile icon={Users} label="Empleados" value={formatNumber(c.employees)} sub={c.employeeYear ? `dato ${c.employeeYear}` : undefined} />
        <MetricTile icon={Percent} label="Cuota de mercado" value={formatPercentPoints(c.marketShare)} />
        <MetricTile icon={Building2} label="Año fiscal" value={c.fiscalYear ? String(c.fiscalYear) : "—"} />
      </div>

      {c.description && (
        <Section title="Descripción" icon={FileText}>
          <p className="text-sm leading-relaxed text-foreground/85">{c.description}</p>
        </Section>
      )}

      <Section title="Actividad económica" icon={Building2}>
        <DetailRow label="Sector (local)" value={orDash(c.sectorRaw)} />
        <DetailRow label="Actividad principal" value={orDash(c.activityMain)} />
        <DetailRow label="Actividades secundarias" value={orDash(c.activitySecondary)} />
      </Section>

      <Section title="Ubicación" icon={MapPin}>
        <DetailRow label="Ciudad" value={orDash(c.city)} />
        <DetailRow label="Departamento" value={orDash(c.department)} />
      </Section>

      <Section title="Indicadores financieros" icon={Coins}>
        <DetailRow label="Ingresos" value={formatCOPFull(c.revenue)} />
        <DetailRow label="EBIT" value={formatCOPFull(c.ebit)} />
        <DetailRow label="Ingresos (UVT)" value={formatNumber(c.revenueUvt)} />
        <DetailRow label="UVT del año fiscal" value={formatNumber(c.uvt)} />
      </Section>

      <Section title="Identificadores de mercado" icon={FileText}>
        <DetailRow label="Ticker" value={orDash(c.ticker)} mono />
        <DetailRow label="ISIN" value={orDash(c.isin)} mono />
        <DetailRow label="LEI" value={orDash(c.lei)} mono />
        <DetailRow label="RUP" value={orDash(c.rup)} mono />
      </Section>

      <Section title="Trazabilidad" icon={ShieldCheck}>
        <DetailRow label="Fuente" value={orDash(c.source)} />
        <DetailRow label="Alerta de calidad" value={orDash(c.dataQualityRaw)} />
        <DetailRow label="Consolidación" value={c.consolidated ? "Consolidado" : "Individual"} />
      </Section>
    </div>
  );
}

function MetricTile({
  icon: Icon,
  label,
  value,
  sub,
}: {
  icon: LucideIcon;
  label: string;
  value: string;
  sub?: string;
}) {
  return (
    <div className="rounded-lg border border-border bg-muted/30 p-3">
      <div className="flex items-center gap-1.5 text-[11px] uppercase tracking-wide text-muted-foreground">
        <Icon className="h-3.5 w-3.5" />
        {label}
      </div>
      <p className="tnum mt-1 text-lg font-semibold">{value}</p>
      {sub && <p className="text-[11px] text-muted-foreground">{sub}</p>}
    </div>
  );
}

function Section({
  title,
  icon: Icon,
  children,
}: {
  title: string;
  icon: LucideIcon;
  children: React.ReactNode;
}) {
  return (
    <div>
      <div className="mb-2 flex items-center gap-1.5">
        <Icon className="h-3.5 w-3.5 text-accent" />
        <h4 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
          {title}
        </h4>
      </div>
      <Separator className="mb-2" />
      <div className="space-y-1.5">{children}</div>
    </div>
  );
}

function DetailRow({
  label,
  value,
  mono,
}: {
  label: string;
  value: string;
  mono?: boolean;
}) {
  return (
    <div className="flex items-start justify-between gap-4 text-sm">
      <span className="shrink-0 text-muted-foreground">{label}</span>
      <span className={`text-right ${mono ? "font-mono text-xs" : ""}`}>{value}</span>
    </div>
  );
}
