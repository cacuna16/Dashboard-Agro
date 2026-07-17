# Agro Colombia · Market Intelligence

Dashboard ejecutivo del mercado **agroindustrial colombiano**. Construido para un
perfil de socia de consultoría estratégica: explorar el mercado, identificar
empresas objetivo y comparar indicadores financieros con una estética cercana a
PitchBook / S&P Capital IQ / Bloomberg.

Cubre **10.000 empresas** con indicadores financieros, geografía, sectores
(CIIU), calidad del dato y presencia en mercados de capitales.

## Stack

- **Next.js 14** (App Router) · **React 18** · **TypeScript** (estricto)
- **Tailwind CSS** con tokens de diseño (light/dark)
- **Recharts** para visualizaciones + un boxplot SVG a medida
- **Lucide** para iconografía
- Componentes de UI estilo *shadcn/ui* escritos a mano (sin dependencias de UI
  externas), para máxima portabilidad.

## Puesta en marcha

```bash
npm install
npm run dev        # http://localhost:3000
```

```bash
npm run build && npm run start   # producción
npm run typecheck                # verificación de tipos
```

> El dataset ya viene incluido en `public/data/companies.json`, por lo que la app
> funciona sin backend.

## Funcionalidades

**Dashboard ejecutivo**
- 8 KPI cards (empresas, ingresos, EBIT, empleados, márgenes, cuota, cobertura
  geográfica) que reaccionan a los filtros.
- **Insights automáticos** en lenguaje natural, recalculados con cada filtro
  (concentración geográfica, cobertura de auditoría, sector más rentable,
  aporte al EBIT de las grandes, alertas de calidad, huella en mercado público).

**Visualizaciones**
- Treemap de distribución por tamaño de empresa.
- Ranking por departamento, por ciudad (Top 20) y por sector (por ingresos).
- Scatter *Ingresos vs EBIT* (color por sector, tamaño por empleados).
- Bubble chart de participación de mercado.
- Boxplot de margen EBIT por sector (percentiles 5–95).
- Histograma de distribución de ingresos.
- Donas de auditoría y consolidación.
- Semáforo de calidad del dato (Buena / Revisar / Crítica).

Los gráficos son **interactivos**: clic en una barra/segmento aplica el filtro;
clic en un punto abre la ficha de la empresa.

**Exploración**
- Panel lateral de **filtros** (ubicación, actividad, tamaño, estatus, año
  fiscal, rangos financieros, calidad, auditoría, consolidación, presencia de
  Ticker/ISIN/LEI).
- **Buscador global** (compañía, NIT, ciudad, ticker, actividad).
- **Ficha de empresa** en drawer lateral con todos los campos e indicadores.
- **Comparador** tipo Capital IQ de hasta 5 empresas, con resaltado del mejor
  valor por métrica.
- **Ranking Top 100** ordenable por cualquier columna.

**Experiencia**
- Dark / Light mode con persistencia.
- Exportar la tabla / selección a **CSV (compatible con Excel)**.
- Exportar cualquier gráfico a **PNG**.
- **Guardar vistas** (combinaciones de filtros) en el navegador.
- **Compartir vista por URL** — el estado de filtros vive en la query string.
- Totalmente **responsive** con transiciones y tooltips enriquecidos.

## Arquitectura

```
src/
  app/            # App Router: layout, page, providers, estilos globales
  lib/
    types.ts          # Modelo de dominio (Company, Filters, …)
    data/repository.ts# CompanyRepository (abstracción lista para BD)
    analytics/        # filtros, agregaciones (KPIs, boxplot, histograma), insights
    export/           # exportación CSV y PNG (sin dependencias)
    hooks/            # tema, vistas guardadas
    state/            # contextos de dashboard y de UI
    url-state.ts      # (de)serialización de filtros ↔ URL
    format.ts         # formato es-CO (COP, %, compactos)
    palette.ts        # paleta categórica y de sectores
  components/
    ui/               # primitivas estilo shadcn (button, card, sheet, multiselect…)
    layout/           # top bar, buscador, sidebar de filtros
    dashboard/        # KPIs, insights, tabla, drawer, comparador, charts/
```

### Preparado para base de datos

Toda la app depende de la interfaz `CompanyRepository` (`src/lib/data/repository.ts`),
no de una fuente concreta. Hoy se resuelve con `StaticJsonRepository` (lee el JSON
incluido). Para conectar una base de datos real basta con crear un
`ApiRepository`/`DbRepository` que implemente `getAll()` (o métodos paginados) y
cambiar una línea en `getRepository()`. Ni la UI ni la capa de analítica cambian.

## Datos

El JSON se genera a partir del Excel original con un script de solo librería
estándar de Python:

```bash
python3 scripts/convert-excel.py <archivo.xlsx> public/data/companies.json
```

El script normaliza los nombres de columnas a camelCase, deriva el **grupo de
sector** desde el código CIIU, clasifica la **calidad del dato** en semáforo y
crea *buckets* de empleados — el mismo modelo que consume el front-end.

### Notas sobre el dataset

- Cifras monetarias en **COP millones** salvo indicación.
- El margen EBIT se guarda como fracción (`0.12` = 12 %).
- La cuota de mercado sólo está reportada para un subconjunto de empresas.
- Ticker / ISIN / LEI son poco frecuentes (mercado mayormente privado), por lo
  que se ofrecen como filtros dedicados.
