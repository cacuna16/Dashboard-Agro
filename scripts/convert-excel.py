#!/usr/bin/env python3
"""
Convert the source Excel workbook into the JSON snapshot consumed by the app.

Pure standard library (no pandas/openpyxl needed): an .xlsx is a zip of XML,
which we parse directly. Regenerate the dataset after a data refresh with:

    python3 scripts/convert-excel.py <input.xlsx> public/data/companies.json

The normalization here (camelCase keys, derived sector groups from CIIU codes,
data-quality traffic-light levels, headcount buckets) mirrors the front-end
`Company` type in src/lib/types.ts. When the app later moves to a database,
this becomes the ETL seed step.
"""
import sys
import re
import json
import zipfile
import xml.etree.ElementTree as ET

NS = "{http://schemas.openxmlformats.org/spreadsheetml/2006/main}"

GROUPS = {
    "011": "Cultivos transitorios",
    "012": "Cultivos permanentes",
    "013": "Propagación de plantas",
    "014": "Ganadería",
    "015": "Explotación mixta",
    "016": "Apoyo agropecuario",
    "017": "Caza y conexas",
    "021": "Silvicultura",
    "022": "Silvicultura",
    "023": "Silvicultura",
    "024": "Silvicultura",
    "031": "Pesca y acuicultura",
    "032": "Pesca y acuicultura",
}


def col_num(ref: str) -> int:
    letters = re.match(r"([A-Z]+)", ref).group(1)
    n = 0
    for c in letters:
        n = n * 26 + (ord(c) - 64)
    return n - 1


def read_shared_strings(z: zipfile.ZipFile) -> list:
    out = []
    for si in ET.fromstring(z.read("xl/sharedStrings.xml")).iter(NS + "si"):
        out.append("".join(t.text or "" for t in si.iter(NS + "t")))
    return out


def read_sheet(z: zipfile.ZipFile, path: str, shared: list) -> list:
    rows = []
    for r in ET.fromstring(z.read(path)).iter(NS + "row"):
        cells = {}
        for c in r.iter(NS + "c"):
            t = c.get("t")
            v = c.find(NS + "v")
            istag = c.find(NS + "is")
            val = None
            if t == "s" and v is not None:
                val = shared[int(v.text)]
            elif t == "inlineStr" and istag is not None:
                val = "".join(x.text or "" for x in istag.iter(NS + "t"))
            elif v is not None:
                val = v.text
            cells[col_num(c.get("r"))] = val
        width = max(cells) + 1 if cells else 0
        rows.append([cells.get(i) for i in range(width)])
    return rows


def s(x):
    if x is None:
        return None
    x = str(x).strip()
    return x or None


def num(x):
    if x in (None, ""):
        return None
    try:
        return round(float(x), 4)
    except ValueError:
        return None


def sector_group(raw):
    if not raw:
        return "Otros"
    m = re.search(r"A(\d{4})", raw)
    if not m:
        return "Otros"
    p3 = m.group(1)[:3]
    if p3 in GROUPS:
        return GROUPS[p3]
    if p3.startswith("02"):
        return "Silvicultura"
    if p3.startswith("03"):
        return "Pesca y acuicultura"
    return "Otros"


def quality(raw):
    if not raw:
        return "Crítica"
    if raw == "OK":
        return "Buena"
    if "desactualizado" in raw:
        return "Revisar"
    return "Crítica"


def emp_bucket(e):
    if e is None:
        return "Sin dato"
    if e <= 10:
        return "1-10"
    if e <= 50:
        return "11-50"
    if e <= 200:
        return "51-200"
    if e <= 1000:
        return "201-1000"
    return "1000+"


def main() -> None:
    if len(sys.argv) < 3:
        print(__doc__)
        sys.exit(1)
    src, dst = sys.argv[1], sys.argv[2]
    z = zipfile.ZipFile(src)
    shared = read_shared_strings(z)
    rows = read_sheet(z, "xl/worksheets/sheet1.xml", shared)
    header = rows[0]

    out = []
    for i, r in enumerate(rows[1:]):
        d = dict(zip(header, r + [None] * (len(header) - len(r))))
        emp = num(d.get("Empleados"))
        emp = int(emp) if emp is not None else None
        out.append(
            {
                "id": int(d["Num"]) if s(d.get("Num")) else i + 1,
                "company": s(d.get("Compañía")),
                "nit": s(d.get("NIT")),
                "sectorRaw": s(d.get("Sector (Local)")),
                "sectorGroup": sector_group(s(d.get("Sector (Local)"))),
                "activityMain": s(d.get("Actividad principal")),
                "activitySecondary": s(d.get("Actividades secundarias")),
                "city": s(d.get("Ciudad")),
                "department": s(d.get("Departamento")),
                "status": s(d.get("Estatus operacional")),
                "fiscalYear": int(float(d["Año fiscal"])) if s(d.get("Año fiscal")) else None,
                "revenue": num(d.get("Ingresos operativos (COP millones)")),
                "ebit": num(d.get("EBIT (COP millones)")),
                "employees": emp,
                "employeeRange": s(d.get("Rango de empleados")),
                "employeeBucket": emp_bucket(emp),
                "employeeYear": int(float(d["Año dato empleados"])) if s(d.get("Año dato empleados")) else None,
                "marketShare": num(d.get("Cuota de mercado (%)")),
                "uvt": num(d.get("UVT del año fiscal (COP)")),
                "revenueUvt": num(d.get("Ingresos (UVT)")),
                "size": s(d.get("Tamaño de empresa")) or "Sin dato",
                "ebitMargin": num(d.get("Margen EBIT")),
                "dataQualityRaw": s(d.get("Alerta de calidad del dato")),
                "qualityLevel": quality(s(d.get("Alerta de calidad del dato"))),
                "audited": s(d.get("Auditado")) == "Auditado",
                "consolidated": s(d.get("Consolidado")) == "Consolidado",
                "source": s(d.get("Fuente")),
                "description": s(d.get("Descripción de la compañía / productos")),
                "isin": s(d.get("ISIN")),
                "lei": s(d.get("LEI")),
                "rup": s(d.get("RUP")),
                "ticker": s(d.get("Ticker")),
            }
        )

    with open(dst, "w", encoding="utf-8") as f:
        json.dump(out, f, ensure_ascii=False, separators=(",", ":"))
    print(f"Wrote {len(out)} companies to {dst}")


if __name__ == "__main__":
    main()
