"use client";

import { useState, useMemo, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import * as XLSX from "xlsx";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from "recharts";
import {
  Upload,
  Download,
  FileSpreadsheet,
  TrendingUp,
  BarChart3,
  PieChart as PieChartIcon,
  Table as TableIcon,
  Search,
  GitMerge,
  X,
  Sparkles,
  Layers,
  CheckCircle2,
  ArrowUpRight,
  SlidersHorizontal,
  DollarSign,
  FileText,
  Calendar,
  Droplets,
} from "lucide-react";
import { AdminOilReports } from "./AdminOilReports";

type RowRecord = Record<string, string | number | boolean | null | undefined>;

interface LoadedDataset {
  id: string;
  name: string;
  fileName: string;
  sheetNames: string[];
  activeSheet: string;
  sheets: Record<string, RowRecord[]>;
  isDemo?: boolean;
  isJoined?: boolean;
}

interface AdminGerenciaReportsProps {
  liveAppointmentsCount: number;
  liveAppointmentsEstimatedRevenue: number;
  canUploadData: boolean;
}

const CHART_COLORS = [
  "#009fe3", // QM Celeste
  "#2d3139", // QM Charcoal
  "#10b981", // Emerald
  "#f59e0b", // Amber
  "#6366f1", // Indigo
  "#0284c7", // Deep Sky
  "#ec4899", // Rose
  "#14b8a6", // Teal
];

const DEMO_ROWS: RowRecord[] = [
  { Mes: "Jul 2026", Division: "Mecánica", Servicio: "Mantención 40k km", Tecnico: "Carlos M.", OT: "OT-1001", Ingreso: 1450000, Costo: 720000, Margen: 730000, Ordenes: 14 },
  { Mes: "Jul 2026", Division: "Mantenimiento", Servicio: "Cambio Aceite Sintético", Tecnico: "Luis R.", OT: "OT-1002", Ingreso: 980000, Costo: 460000, Margen: 520000, Ordenes: 18 },
  { Mes: "Jul 2026", Division: "Desabolladura", Servicio: "Choque Lateral", Tecnico: "Pedro S.", OT: "OT-1003", Ingreso: 1850000, Costo: 940000, Margen: 910000, Ordenes: 6 },
  { Mes: "Jul 2026", Division: "Pintura", Servicio: "Pintura al Horno 60°C", Tecnico: "Jorge V.", OT: "OT-1004", Ingreso: 2420000, Costo: 1180000, Margen: 1240000, Ordenes: 9 },

  { Mes: "Ago 2026", Division: "Mecánica", Servicio: "Frenos & Suspensión", Tecnico: "Carlos M.", OT: "OT-1015", Ingreso: 1620000, Costo: 790000, Margen: 830000, Ordenes: 16 },
  { Mes: "Ago 2026", Division: "Mantenimiento", Servicio: "Mantención Pauta OEM", Tecnico: "Luis R.", OT: "OT-1016", Ingreso: 1150000, Costo: 530000, Margen: 620000, Ordenes: 19 },
  { Mes: "Ago 2026", Division: "Desabolladura", Servicio: "Cancha de Estiraje", Tecnico: "Pedro S.", OT: "OT-1017", Ingreso: 2100000, Costo: 1080000, Margen: 1020000, Ordenes: 7 },
  { Mes: "Ago 2026", Division: "Pintura", Servicio: "Pintura Completa", Tecnico: "Jorge V.", OT: "OT-1018", Ingreso: 2680000, Costo: 1290000, Margen: 1390000, Ordenes: 10 },

  { Mes: "Sep 2026", Division: "Mecánica", Servicio: "Kit Distribución", Tecnico: "Carlos M.", OT: "OT-1031", Ingreso: 1890000, Costo: 940000, Margen: 950000, Ordenes: 15 },
  { Mes: "Sep 2026", Division: "Mantenimiento", Servicio: "Pre-Revisión Técnica", Tecnico: "Luis R.", OT: "OT-1032", Ingreso: 1320000, Costo: 560000, Margen: 760000, Ordenes: 24 },
  { Mes: "Sep 2026", Division: "Desabolladura", Servicio: "Parachoques Termofusión", Tecnico: "Pedro S.", OT: "OT-1033", Ingreso: 1950000, Costo: 980000, Margen: 970000, Ordenes: 8 },
  { Mes: "Sep 2026", Division: "Pintura", Servicio: "Pulido & Cerámico 9H", Tecnico: "Jorge V.", OT: "OT-1034", Ingreso: 2890000, Costo: 1320000, Margen: 1570000, Ordenes: 11 },

  { Mes: "Oct 2026", Division: "Mecánica", Servicio: "Diagnóstico Scanner", Tecnico: "Carlos M.", OT: "OT-1050", Ingreso: 2150000, Costo: 1010000, Margen: 1140000, Ordenes: 20 },
  { Mes: "Oct 2026", Division: "Mantenimiento", Servicio: "Afinamiento Motor", Tecnico: "Luis R.", OT: "OT-1051", Ingreso: 1480000, Costo: 670000, Margen: 810000, Ordenes: 21 },
  { Mes: "Oct 2026", Division: "Desabolladura", Servicio: "Puerta & Guardafango", Tecnico: "Pedro S.", OT: "OT-1052", Ingreso: 2340000, Costo: 1190000, Margen: 1150000, Ordenes: 9 },
  { Mes: "Oct 2026", Division: "Pintura", Servicio: "Pintura al Horno 60°C", Tecnico: "Jorge V.", OT: "OT-1053", Ingreso: 3180000, Costo: 1490000, Margen: 1690000, Ordenes: 12 },

  { Mes: "Nov 2026", Division: "Mecánica", Servicio: "Embrague & Tren Delantero", Tecnico: "Carlos M.", OT: "OT-1074", Ingreso: 2420000, Costo: 1150000, Margen: 1270000, Ordenes: 18 },
  { Mes: "Nov 2026", Division: "Mantenimiento", Servicio: "Mantención Pauta OEM", Tecnico: "Luis R.", OT: "OT-1075", Ingreso: 1650000, Costo: 730000, Margen: 920000, Ordenes: 22 },
  { Mes: "Nov 2026", Division: "Desabolladura", Servicio: "Choque Estructural", Tecnico: "Pedro S.", OT: "OT-1076", Ingreso: 2560000, Costo: 1260000, Margen: 1300000, Ordenes: 8 },
  { Mes: "Nov 2026", Division: "Pintura", Servicio: "Pintura por Pieza OEM", Tecnico: "Jorge V.", OT: "OT-1077", Ingreso: 3490000, Costo: 1580000, Margen: 1910000, Ordenes: 13 },

  { Mes: "Dic 2026", Division: "Mecánica", Servicio: "Frenos & Scanner", Tecnico: "Carlos M.", OT: "OT-1098", Ingreso: 2680000, Costo: 1240000, Margen: 1440000, Ordenes: 21 },
  { Mes: "Dic 2026", Division: "Mantenimiento", Servicio: "Cambio Aceite + Filtros", Tecnico: "Luis R.", OT: "OT-1099", Ingreso: 1840000, Costo: 810000, Margen: 1030000, Ordenes: 26 },
  { Mes: "Dic 2026", Division: "Desabolladura", Servicio: "Desabolladura Express", Tecnico: "Pedro S.", OT: "OT-1100", Ingreso: 2790000, Costo: 1350000, Margen: 1440000, Ordenes: 10 },
  { Mes: "Dic 2026", Division: "Pintura", Servicio: "Pintura al Horno 60°C", Tecnico: "Jorge V.", OT: "OT-1101", Ingreso: 3920000, Costo: 1740000, Margen: 2180000, Ordenes: 15 },
];

const DEMO_DATASET: LoadedDataset = {
  id: "demo-qm",
  name: "Resumen Demo Taller QM (2do Semestre)",
  fileName: "Demo_Finanzas_QM_2026.xlsx",
  sheetNames: ["Resumen_Operacional"],
  activeSheet: "Resumen_Operacional",
  sheets: { Resumen_Operacional: DEMO_ROWS },
  isDemo: true,
};

function parseNumericValue(val: unknown): number | null {
  if (typeof val === "number" && !isNaN(val)) return val;
  if (typeof val !== "string") return null;
  const trimmed = val.trim();
  if (!trimmed) return null;
  // Clean Chilean/US currency formats like "$1.250.000", "1,250,000", "45.5%"
  const cleaned = trimmed
    .replace(/\$/g, "")
    .replace(/CLP/gi, "")
    .replace(/%/g, "")
    .replace(/\s+/g, "");
  // If format looks like Chilean thousands dots (e.g. 1.250.000)
  if (/^-?\d{1,3}(\.\d{3})+(,\d+)?$/.test(cleaned)) {
    const num = Number(cleaned.replace(/\./g, "").replace(",", "."));
    return isNaN(num) ? null : num;
  }
  const num = Number(cleaned.replace(/,/g, ""));
  return isNaN(num) ? null : num;
}

function formatSmartNumber(val: number, colName = ""): string {
  const looksMoney = /ingreso|monto|total|precio|valor|venta|costo|margen|neto|bruto|iva|saldo|factura|abono|clp/i.test(
    colName
  );
  if (looksMoney || Math.abs(val) >= 10000) {
    return `$${Math.round(val).toLocaleString("es-CL")}`;
  }
  return Number.isInteger(val)
    ? val.toLocaleString("es-CL")
    : val.toLocaleString("es-CL", { maximumFractionDigits: 2 });
}

function formatCompactAxis(val: number): string {
  if (Math.abs(val) >= 1_000_000) return `$${(val / 1_000_000).toFixed(1)}M`;
  if (Math.abs(val) >= 1_000) return `${(val / 1_000).toFixed(0)}k`;
  return String(val);
}

export function AdminGerenciaReports({
  liveAppointmentsCount,
  liveAppointmentsEstimatedRevenue,
  canUploadData,
}: AdminGerenciaReportsProps) {
  const [reportView, setReportView] = useState<"oils" | "studio">("oils");
  const [datasets, setDatasets] = useState<LoadedDataset[]>([DEMO_DATASET]);
  const [activeDatasetId, setActiveDatasetId] = useState<string>(DEMO_DATASET.id);
  const [isDraggingFile, setIsDraggingFile] = useState(false);
  const [parseMessage, setParseMessage] = useState<string | null>(null);
  const [parseError, setParseError] = useState<string | null>(null);

  // Interactive BI Controls
  const [chartType, setChartType] = useState<"area" | "bar">("area");
  const [selectedGroupCol, setSelectedGroupCol] = useState<string>("");
  const [selectedSecondaryGroupCol, setSelectedSecondaryGroupCol] = useState<string>("");
  const [selectedMetricCol, setSelectedMetricCol] = useState<string>("");
  const [selectedCompareCol, setSelectedCompareCol] = useState<string>("");
  const [aggregation, setAggregation] = useState<"sum" | "avg" | "count">("sum");

  // Search, filter & pagination for Data Explorer table
  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilterVal, setCategoryFilterVal] = useState<string>("ALL");
  const [page, setPage] = useState(1);
  const PAGE_SIZE = 12;

  // Cross-Excel Join Studio state
  const [showJoinModal, setShowJoinModal] = useState(false);
  const [joinLeftId, setJoinLeftId] = useState("");
  const [joinRightId, setJoinRightId] = useState("");
  const [joinLeftKey, setJoinLeftKey] = useState("");
  const [joinRightKey, setJoinRightKey] = useState("");

  const fileInputRef = useRef<HTMLInputElement>(null);

  const activeDataset = useMemo(
    () => datasets.find((d) => d.id === activeDatasetId) || datasets[0],
    [datasets, activeDatasetId]
  );

  const rawRows = useMemo(() => {
    if (!activeDataset) return [];
    return activeDataset.sheets[activeDataset.activeSheet] || [];
  }, [activeDataset]);

  // Auto-detect columns & column types from active sheet
  const { allColumns, numericColumns, textColumns } = useMemo(() => {
    const colSet = new Set<string>();
    for (const row of rawRows.slice(0, 200)) {
      for (const k of Object.keys(row)) {
        if (k && !k.startsWith("__EMPTY")) colSet.add(k);
      }
    }
    const cols = Array.from(colSet);
    const numCols: string[] = [];
    const txtCols: string[] = [];

    for (const col of cols) {
      let validCount = 0;
      let numericCount = 0;
      for (const row of rawRows.slice(0, 100)) {
        const v = row[col];
        if (v !== null && v !== undefined && String(v).trim() !== "") {
          validCount++;
          if (parseNumericValue(v) !== null) numericCount++;
        }
      }
      if (validCount > 0 && numericCount / validCount >= 0.7) {
        numCols.push(col);
      } else {
        txtCols.push(col);
      }
    }

    return { allColumns: cols, numericColumns: numCols, textColumns: txtCols };
  }, [rawRows]);

  // Effective chosen columns with smart automatic defaults
  const effectiveGroupCol =
    selectedGroupCol && allColumns.includes(selectedGroupCol)
      ? selectedGroupCol
      : textColumns[0] || allColumns[0] || "";

  const effectiveSecondaryGroupCol =
    selectedSecondaryGroupCol && allColumns.includes(selectedSecondaryGroupCol)
      ? selectedSecondaryGroupCol
      : textColumns[1] || textColumns[0] || allColumns[0] || "";

  const effectiveMetricCol =
    selectedMetricCol && numericColumns.includes(selectedMetricCol)
      ? selectedMetricCol
      : numericColumns[0] || "";

  const effectiveCompareCol =
    selectedCompareCol === "NONE"
      ? ""
      : selectedCompareCol && numericColumns.includes(selectedCompareCol)
      ? selectedCompareCol
      : numericColumns[1] || "";

  // Unique values for quick category filter pills (from secondary group col)
  const filterOptions = useMemo(() => {
    if (!effectiveSecondaryGroupCol) return [];
    const vals = new Set<string>();
    for (const r of rawRows) {
      const v = String(r[effectiveSecondaryGroupCol] ?? "").trim();
      if (v) vals.add(v);
    }
    const arr = Array.from(vals);
    return arr.length <= 12 ? arr : arr.slice(0, 10);
  }, [rawRows, effectiveSecondaryGroupCol]);

  // Filtered rows
  const filteredRows = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return rawRows.filter((row) => {
      if (
        categoryFilterVal !== "ALL" &&
        effectiveSecondaryGroupCol &&
        String(row[effectiveSecondaryGroupCol] ?? "").trim() !== categoryFilterVal
      ) {
        return false;
      }
      if (!q) return true;
      return Object.values(row).some((val) =>
        String(val ?? "")
          .toLowerCase()
          .includes(q)
      );
    });
  }, [rawRows, searchQuery, categoryFilterVal, effectiveSecondaryGroupCol]);

  // KPI Aggregations
  const kpis = useMemo(() => {
    let primarySum = 0;
    let primaryCount = 0;
    let compareSum = 0;
    let maxVal = 0;

    for (const r of filteredRows) {
      const v1 = effectiveMetricCol ? parseNumericValue(r[effectiveMetricCol]) : null;
      if (v1 !== null) {
        primarySum += v1;
        primaryCount++;
        if (v1 > maxVal) maxVal = v1;
      }
      const v2 = effectiveCompareCol ? parseNumericValue(r[effectiveCompareCol]) : null;
      if (v2 !== null) {
        compareSum += v2;
      }
    }

    const avg = primaryCount > 0 ? primarySum / primaryCount : 0;
    const diff = primarySum - compareSum;
    const marginPct = primarySum > 0 && effectiveCompareCol ? (diff / primarySum) * 100 : null;

    return {
      rowCount: filteredRows.length,
      primarySum,
      compareSum,
      avg,
      maxVal,
      diff,
      marginPct,
    };
  }, [filteredRows, effectiveMetricCol, effectiveCompareCol]);

  // Chart 1 Data: Grouped by effectiveGroupCol
  const primaryChartData = useMemo(() => {
    if (!effectiveGroupCol) return [];
    const buckets = new Map<
      string,
      { name: string; primary: number; compare: number; count: number }
    >();

    for (const r of filteredRows) {
      const key = String(r[effectiveGroupCol] ?? "Sin dato").trim() || "Sin dato";
      const cur = buckets.get(key) || { name: key, primary: 0, compare: 0, count: 0 };
      const v1 = effectiveMetricCol ? parseNumericValue(r[effectiveMetricCol]) || 0 : 1;
      const v2 = effectiveCompareCol ? parseNumericValue(r[effectiveCompareCol]) || 0 : 0;
      cur.primary += v1;
      cur.compare += v2;
      cur.count += 1;
      buckets.set(key, cur);
    }

    return Array.from(buckets.values())
      .map((b) => ({
        name: b.name,
        primary:
          aggregation === "count"
            ? b.count
            : aggregation === "avg"
            ? Math.round(b.primary / Math.max(1, b.count))
            : Math.round(b.primary),
        compare:
          aggregation === "avg"
            ? Math.round(b.compare / Math.max(1, b.count))
            : Math.round(b.compare),
        count: b.count,
      }))
      .slice(0, 24);
  }, [filteredRows, effectiveGroupCol, effectiveMetricCol, effectiveCompareCol, aggregation]);

  // Chart 2 & 3 Data: Grouped by effectiveSecondaryGroupCol (Donut + Top Ranking)
  const secondaryChartData = useMemo(() => {
    if (!effectiveSecondaryGroupCol) return [];
    const buckets = new Map<string, { name: string; value: number; count: number }>();

    for (const r of filteredRows) {
      const key = String(r[effectiveSecondaryGroupCol] ?? "Otros").trim() || "Otros";
      const cur = buckets.get(key) || { name: key, value: 0, count: 0 };
      const v1 = effectiveMetricCol ? parseNumericValue(r[effectiveMetricCol]) || 0 : 1;
      cur.value += v1;
      cur.count += 1;
      buckets.set(key, cur);
    }

    return Array.from(buckets.values())
      .map((b) => ({
        name: b.name,
        value:
          aggregation === "count"
            ? b.count
            : aggregation === "avg"
            ? Math.round(b.value / Math.max(1, b.count))
            : Math.round(b.value),
        count: b.count,
      }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 10);
  }, [filteredRows, effectiveSecondaryGroupCol, effectiveMetricCol, aggregation]);

  const secondaryTotal = useMemo(
    () => secondaryChartData.reduce((acc, item) => acc + item.value, 0),
    [secondaryChartData]
  );

  // Parse 1 or multiple uploaded Excel / CSV files
  const handleExcelFiles = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setParseError(null);
    setParseMessage(null);

    const newlyLoaded: LoadedDataset[] = [];

    for (const file of Array.from(files)) {
      try {
        const buffer = await file.arrayBuffer();
        const workbook = XLSX.read(buffer, { type: "array", cellDates: true });
        const sheets: Record<string, RowRecord[]> = {};

        for (const sheetName of workbook.SheetNames) {
          const ws = workbook.Sheets[sheetName];
          const json = XLSX.utils.sheet_to_json<Record<string, unknown>>(ws, {
            defval: "",
            raw: true,
          });
          // Normalize Date objects to clean es-CL strings
          const normalized = json.map((row) => {
            const out: RowRecord = {};
            for (const [k, v] of Object.entries(row)) {
              const cleanKey = k.trim();
              if (v instanceof Date) {
                out[cleanKey] = v.toLocaleDateString("es-CL");
              } else if (
                typeof v === "string" ||
                typeof v === "number" ||
                typeof v === "boolean" ||
                v === null ||
                v === undefined
              ) {
                out[cleanKey] = v;
              } else {
                out[cleanKey] = String(v);
              }
            }
            return out;
          });
          sheets[sheetName] = normalized;
        }

        const firstNonEmpty =
          workbook.SheetNames.find((s) => (sheets[s]?.length || 0) > 0) ||
          workbook.SheetNames[0];

        newlyLoaded.push({
          id: `xls-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          name: file.name.replace(/\.[^.]+$/, ""),
          fileName: file.name,
          sheetNames: workbook.SheetNames,
          activeSheet: firstNonEmpty,
          sheets,
        });
      } catch (err) {
        console.error("Excel parse error:", err);
        setParseError(`No se pudo leer "${file.name}". Verifica que sea .xlsx, .xls o .csv válido.`);
      }
    }

    if (newlyLoaded.length > 0) {
      setDatasets((prev) => [...newlyLoaded, ...prev]);
      setActiveDatasetId(newlyLoaded[0].id);
      setSelectedGroupCol("");
      setSelectedSecondaryGroupCol("");
      setSelectedMetricCol("");
      setSelectedCompareCol("");
      setCategoryFilterVal("ALL");
      setSearchQuery("");
      setPage(1);
      setParseMessage(
        `${newlyLoaded.length} ${
          newlyLoaded.length === 1 ? "archivo Excel cargado" : "archivos Excel cargados"
        } con éxito. Columnas y gráficos generados automáticamente.`
      );
    }
  };

  const handleChangeSheet = (sheetName: string) => {
    setDatasets((prev) =>
      prev.map((d) => (d.id === activeDataset.id ? { ...d, activeSheet: sheetName } : d))
    );
    setSelectedGroupCol("");
    setSelectedSecondaryGroupCol("");
    setSelectedMetricCol("");
    setSelectedCompareCol("");
    setCategoryFilterVal("ALL");
    setPage(1);
  };

  const handleRemoveDataset = (id: string) => {
    setDatasets((prev) => {
      const remaining = prev.filter((d) => d.id !== id);
      if (remaining.length === 0) return [DEMO_DATASET];
      if (activeDatasetId === id) setActiveDatasetId(remaining[0].id);
      return remaining;
    });
  };

  // Cross-reference (Left Join) two loaded Excel datasets on a key column
  const handleExecuteJoin = () => {
    const leftDs = datasets.find((d) => d.id === joinLeftId);
    const rightDs = datasets.find((d) => d.id === joinRightId);
    if (!leftDs || !rightDs || !joinLeftKey || !joinRightKey) return;

    const leftRows = leftDs.sheets[leftDs.activeSheet] || [];
    const rightRows = rightDs.sheets[rightDs.activeSheet] || [];

    const rightIndex = new Map<string, RowRecord>();
    for (const r of rightRows) {
      const key = String(r[joinRightKey] ?? "")
        .trim()
        .toUpperCase();
      if (key) rightIndex.set(key, r);
    }

    let matchCount = 0;
    const joinedRows: RowRecord[] = leftRows.map((lr) => {
      const key = String(lr[joinLeftKey] ?? "")
        .trim()
        .toUpperCase();
      const match = key ? rightIndex.get(key) : undefined;
      if (match) matchCount++;

      const merged: RowRecord = { ...lr };
      if (match) {
        for (const [rk, rv] of Object.entries(match)) {
          if (rk === joinRightKey) continue;
          const targetCol = rk in merged ? `${rk} (${rightDs.name})` : rk;
          merged[targetCol] = rv;
        }
      }
      return merged;
    });

    const joinedDataset: LoadedDataset = {
      id: `join-${Date.now()}`,
      name: `Cruce: ${leftDs.name} × ${rightDs.name}`,
      fileName: `Cruce_${leftDs.name}_${rightDs.name}.xlsx`,
      sheetNames: ["Datos_Cruzados"],
      activeSheet: "Datos_Cruzados",
      sheets: { Datos_Cruzados: joinedRows },
      isJoined: true,
    };

    setDatasets((prev) => [joinedDataset, ...prev]);
    setActiveDatasetId(joinedDataset.id);
    setSelectedGroupCol("");
    setSelectedSecondaryGroupCol("");
    setSelectedMetricCol("");
    setSelectedCompareCol("");
    setShowJoinModal(false);
    setParseMessage(
      `Cruce completado: ${joinedRows.length} filas generadas (${matchCount} coincidencias por "${joinLeftKey}").`
    );
  };

  // Export polished multi-sheet Excel workbook (.xlsx)
  const handleExportExcel = () => {
    const wb = XLSX.utils.book_new();

    // Sheet 1: Executive KPI Summary
    const summaryRows = [
      { Indicador: "Fuente de Datos", Valor: activeDataset?.name || "Reporte QM" },
      { Indicador: "Hoja Analizada", Valor: activeDataset?.activeSheet || "-" },
      { Indicador: "Fecha Generación", Valor: new Date().toLocaleString("es-CL") },
      { Indicador: "Total Registros Filtrados", Valor: kpis.rowCount },
      {
        Indicador: `Total ${effectiveMetricCol || "Métrica"}`,
        Valor: Math.round(kpis.primarySum),
      },
      {
        Indicador: `Promedio ${effectiveMetricCol || "Métrica"}`,
        Valor: Math.round(kpis.avg),
      },
      ...(effectiveCompareCol
        ? [
            {
              Indicador: `Total ${effectiveCompareCol}`,
              Valor: Math.round(kpis.compareSum),
            },
            {
              Indicador: `Diferencia (${effectiveMetricCol} - ${effectiveCompareCol})`,
              Valor: Math.round(kpis.diff),
            },
          ]
        : []),
      { Indicador: "Citas Web Registradas (Supabase)", Valor: liveAppointmentsCount },
    ];
    const wsSummary = XLSX.utils.json_to_sheet(summaryRows);
    XLSX.utils.book_append_sheet(wb, wsSummary, "Resumen_KPIs");

    // Sheet 2: Grouped Chart Table
    if (primaryChartData.length > 0) {
      const groupedExport = primaryChartData.map((row) => ({
        [effectiveGroupCol || "Grupo"]: row.name,
        [effectiveMetricCol || "Valor"]: row.primary,
        ...(effectiveCompareCol ? { [effectiveCompareCol]: row.compare } : {}),
        Registros: row.count,
      }));
      const wsGrouped = XLSX.utils.json_to_sheet(groupedExport);
      XLSX.utils.book_append_sheet(wb, wsGrouped, "Resumen_Grafico");
    }

    // Sheet 3: Full Filtered Detail
    if (filteredRows.length > 0) {
      const wsDetail = XLSX.utils.json_to_sheet(filteredRows);
      XLSX.utils.book_append_sheet(wb, wsDetail, "Detalle_Datos");
    }

    const todayStr = new Date().toISOString().slice(0, 10);
    XLSX.writeFile(wb, `Reporte_Gerencia_QM_${todayStr}.xlsx`);
  };

  // Pagination helpers
  const totalPages = Math.max(1, Math.ceil(filteredRows.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pagedRows = filteredRows.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);
  const visibleTableCols = allColumns.slice(0, 8);

  const leftJoinCols = useMemo(() => {
    const ds = datasets.find((d) => d.id === joinLeftId);
    const rows = ds ? ds.sheets[ds.activeSheet] || [] : [];
    return rows[0] ? Object.keys(rows[0]) : [];
  }, [datasets, joinLeftId]);

  const rightJoinCols = useMemo(() => {
    const ds = datasets.find((d) => d.id === joinRightId);
    const rows = ds ? ds.sheets[ds.activeSheet] || [] : [];
    return rows[0] ? Object.keys(rows[0]) : [];
  }, [datasets, joinRightId]);

  // Gerencia role is strictly read-only: visualize published reports & download exports (no Excel upload studio)
  if (!canUploadData) {
    return <AdminOilReports canUploadData={false} />;
  }

  return (
    <div className="space-y-6">
      {/* ==================== REPORT MODULE SWITCHER (SUPER ADMIN ONLY) ==================== */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 print:hidden">
        <div className="inline-flex p-1 rounded-full bg-[#f1f5f9] dark:bg-[#161e2c] border border-[#e2e8f0] dark:border-[#1e293b] shadow-xs self-start">
          {[
            { id: "oils" as const, label: "Consumo de Aceites", icon: Droplets },
            { id: "studio" as const, label: "Estudio BI Libre (Excels)", icon: FileSpreadsheet },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = reportView === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setReportView(tab.id)}
                className={`relative px-4 py-2 rounded-full text-xs font-bold transition-colors flex items-center gap-1.5 cursor-pointer ${
                  active
                    ? "text-white"
                    : "text-[#475569] dark:text-[#94a3b8] hover:text-[#0f172a] dark:hover:text-white"
                }`}
              >
                {active && (
                  <motion.div
                    layoutId="gerenciaReportSubTab"
                    className="absolute inset-0 rounded-full bg-[#009fe3] shadow-sm shadow-[#009fe3]/30"
                    transition={{ type: "spring", stiffness: 380, damping: 30 }}
                  />
                )}
                <Icon className="w-3.5 h-3.5 relative z-10" />
                <span className="relative z-10">{tab.label}</span>
              </button>
            );
          })}
        </div>

        <span className="text-[11px] font-medium text-[#64748b] dark:text-[#94a3b8]">
          {reportView === "oils"
            ? "Super Admin · Sube y publica los CSV de Gestión Taller para Gerencia"
            : "Super Admin · Explorador multipropósito para otras planillas Excel"}
        </span>
      </div>

      {reportView === "oils" ? (
        <AdminOilReports canUploadData={true} />
      ) : (
        <div className="space-y-8">
      {/* ==================== HEADER & PRIMARY ACTIONS ==================== */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#009fe3]/10 border border-[#009fe3]/25 text-[#009fe3] text-[10px] font-black uppercase tracking-widest mb-2">
            <TrendingUp className="w-3.5 h-3.5" />
            <span>Inteligencia de Negocio · Gerencia QM</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-[#0f172a] dark:text-white tracking-tight">
            Reportes Ejecutivos y Análisis Excel
          </h1>
          <p className="text-xs sm:text-sm text-[#475569] dark:text-[#94a3b8] mt-1 max-w-2xl">
            Carga uno o varios archivos Excel (.xlsx / .csv), cruza planillas, visualiza gráficos interactivos en tiempo real y exporta reportes ejecutivos listos para gerencia.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="h-10 px-4 sm:px-5 rounded-full text-xs font-bold text-[#0f172a] dark:text-white bg-white dark:bg-[#161e2c] border border-slate-300 dark:border-slate-700 hover:border-[#009fe3] hover:text-[#009fe3] transition-all inline-flex items-center gap-2 shadow-sm"
          >
            <Upload className="w-3.5 h-3.5 text-[#009fe3]" />
            <span>Cargar Excel (.xlsx)</span>
          </button>

          {datasets.length >= 2 && (
            <button
              type="button"
              onClick={() => {
                setJoinLeftId(datasets[0]?.id || "");
                setJoinRightId(datasets[1]?.id || "");
                setShowJoinModal((v) => !v);
              }}
              className="h-10 px-4 sm:px-5 rounded-full text-xs font-bold text-[#0f172a] dark:text-white bg-slate-100 dark:bg-[#161e2c] border border-slate-300 dark:border-slate-700 hover:border-[#009fe3] transition-all inline-flex items-center gap-2"
            >
              <GitMerge className="w-3.5 h-3.5 text-[#009fe3]" />
              <span>Cruzar Excels</span>
            </button>
          )}

          <button
            type="button"
            onClick={handleExportExcel}
            className="h-10 px-5 rounded-full text-xs font-bold text-white bg-[#009fe3] hover:bg-[#0088c6] shadow-md shadow-[#009fe3]/25 transition-all inline-flex items-center gap-2 active:scale-95"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Exportar Excel</span>
          </button>

          <input
            ref={fileInputRef}
            type="file"
            accept=".xlsx,.xls,.csv"
            multiple
            className="sr-only"
            onChange={(e) => {
              handleExcelFiles(e.target.files);
              e.target.value = "";
            }}
          />
        </div>
      </div>

      {/* ==================== MULTI-EXCEL DROPZONE & SOURCE PILLS ==================== */}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setIsDraggingFile(true);
        }}
        onDragLeave={() => setIsDraggingFile(false)}
        onDrop={(e) => {
          e.preventDefault();
          setIsDraggingFile(false);
          handleExcelFiles(e.dataTransfer.files);
        }}
        className={`rounded-[22px] border-2 border-dashed p-4 sm:p-5 transition-all ${
          isDraggingFile
            ? "border-[#009fe3] bg-[#009fe3]/10 scale-[1.005]"
            : "border-slate-300 dark:border-slate-700 bg-[#f8fafc] dark:bg-[#101620]"
        }`}
      >
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-[#009fe3]/15 text-[#009fe3] flex items-center justify-center shrink-0">
              <FileSpreadsheet className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs sm:text-sm font-black text-[#0f172a] dark:text-white">
                Arrastra tus planillas Excel aquí (puedes cargar varias a la vez)
              </p>
              <p className="text-[11px] text-[#64748b] dark:text-[#94a3b8]">
                Soporta <code className="font-bold">.xlsx</code>, <code className="font-bold">.xls</code> y <code className="font-bold">.csv</code> · Procesamiento instantáneo con detección automática de columnas y hojas.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="h-9 px-4 rounded-full text-xs font-bold text-[#009fe3] bg-white dark:bg-[#161e2c] border border-[#009fe3]/40 hover:bg-[#009fe3] hover:text-white transition-colors self-start md:self-auto shrink-0"
          >
            + Seleccionar archivos
          </button>
        </div>

        {/* Loaded Datasets Pills */}
        <div className="flex flex-wrap items-center gap-2 mt-4 pt-4 border-t border-slate-200/80 dark:border-slate-800">
          <span className="text-[10px] font-black uppercase tracking-wider text-slate-400 mr-1">
            Fuentes activas:
          </span>
          {datasets.map((ds) => {
            const isActive = ds.id === activeDataset?.id;
            const rowCount = (ds.sheets[ds.activeSheet] || []).length;
            return (
              <div
                key={ds.id}
                className={`inline-flex items-center gap-2 pl-3 pr-2 py-1.5 rounded-full text-xs font-bold border transition-all ${
                  isActive
                    ? "bg-[#009fe3] border-[#009fe3] text-white shadow-sm shadow-[#009fe3]/25"
                    : "bg-white dark:bg-[#161e2c] border-slate-200 dark:border-slate-700 text-[#334155] dark:text-slate-300 hover:border-[#009fe3]"
                }`}
              >
                <button
                  type="button"
                  onClick={() => {
                    setActiveDatasetId(ds.id);
                    setSelectedGroupCol("");
                    setSelectedSecondaryGroupCol("");
                    setSelectedMetricCol("");
                    setSelectedCompareCol("");
                    setCategoryFilterVal("ALL");
                    setPage(1);
                  }}
                  className="inline-flex items-center gap-1.5"
                >
                  {ds.isDemo ? (
                    <Sparkles className="w-3 h-3" />
                  ) : ds.isJoined ? (
                    <GitMerge className="w-3 h-3" />
                  ) : (
                    <FileSpreadsheet className="w-3 h-3" />
                  )}
                  <span className="max-w-[180px] truncate">{ds.name}</span>
                  <span
                    className={`text-[10px] px-1.5 py-0.5 rounded-full ${
                      isActive ? "bg-white/20 text-white" : "bg-slate-100 dark:bg-slate-800"
                    }`}
                  >
                    {rowCount}
                  </span>
                </button>
                {!ds.isDemo && (
                  <button
                    type="button"
                    onClick={() => handleRemoveDataset(ds.id)}
                    className="p-0.5 rounded-full hover:bg-black/15"
                    title="Quitar archivo"
                  >
                    <X className="w-3 h-3" />
                  </button>
                )}
              </div>
            );
          })}

          {/* Sheet Selector if workbook has multiple sheets */}
          {activeDataset && activeDataset.sheetNames.length > 1 && (
            <div className="ml-auto flex items-center gap-1.5">
              <Layers className="w-3.5 h-3.5 text-[#009fe3]" />
              <select
                value={activeDataset.activeSheet}
                onChange={(e) => handleChangeSheet(e.target.value)}
                className="h-8 px-2.5 rounded-lg bg-white dark:bg-[#161e2c] border border-slate-300 dark:border-slate-700 text-xs font-bold"
              >
                {activeDataset.sheetNames.map((sn) => (
                  <option key={sn} value={sn}>
                    Hoja: {sn}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>

        {/* Status / Parse Feedback */}
        <AnimatePresence>
          {parseMessage && (
            <motion.div
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="mt-3 flex items-center gap-2 text-xs font-semibold text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 px-3.5 py-2 rounded-xl"
            >
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{parseMessage}</span>
            </motion.div>
          )}
          {parseError && (
            <motion.div
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="mt-3 text-xs font-semibold text-red-700 dark:text-red-300 bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-800 px-3.5 py-2 rounded-xl"
            >
              {parseError}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* ==================== CROSS-EXCEL JOIN PANEL (Collapsible) ==================== */}
      <AnimatePresence>
        {showJoinModal && datasets.length >= 2 && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden"
          >
            <div className="rounded-[22px] bg-white dark:bg-[#101620] border-2 border-[#009fe3]/40 p-5 sm:p-6 space-y-4 shadow-lg">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-black text-[#0f172a] dark:text-white flex items-center gap-2">
                  <GitMerge className="w-4 h-4 text-[#009fe3]" />
                  <span>Cruzar dos planillas Excel por columna clave (Left Join)</span>
                </h3>
                <button
                  type="button"
                  onClick={() => setShowJoinModal(false)}
                  className="text-slate-400 hover:text-slate-600 p-1"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                <div>
                  <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">
                    Planilla Base (A)
                  </label>
                  <select
                    value={joinLeftId}
                    onChange={(e) => {
                      setJoinLeftId(e.target.value);
                      setJoinLeftKey("");
                    }}
                    className="w-full h-10 px-3 rounded-xl bg-slate-50 dark:bg-[#161e2c] border border-slate-300 dark:border-slate-700 text-xs font-bold"
                  >
                    {datasets.map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">
                    Columna Clave A
                  </label>
                  <select
                    value={joinLeftKey}
                    onChange={(e) => setJoinLeftKey(e.target.value)}
                    className="w-full h-10 px-3 rounded-xl bg-slate-50 dark:bg-[#161e2c] border border-slate-300 dark:border-slate-700 text-xs font-bold"
                  >
                    <option value="">Selecciona columna...</option>
                    {leftJoinCols.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">
                    Planilla a Cruzar (B)
                  </label>
                  <select
                    value={joinRightId}
                    onChange={(e) => {
                      setJoinRightId(e.target.value);
                      setJoinRightKey("");
                    }}
                    className="w-full h-10 px-3 rounded-xl bg-slate-50 dark:bg-[#161e2c] border border-slate-300 dark:border-slate-700 text-xs font-bold"
                  >
                    {datasets.map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">
                    Columna Clave B
                  </label>
                  <select
                    value={joinRightKey}
                    onChange={(e) => setJoinRightKey(e.target.value)}
                    className="w-full h-10 px-3 rounded-xl bg-slate-50 dark:bg-[#161e2c] border border-slate-300 dark:border-slate-700 text-xs font-bold"
                  >
                    <option value="">Selecciona columna...</option>
                    {rightJoinCols.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="flex justify-end">
                <button
                  type="button"
                  disabled={!joinLeftKey || !joinRightKey}
                  onClick={handleExecuteJoin}
                  className="h-10 px-6 rounded-full text-xs font-bold text-white bg-[#009fe3] hover:bg-[#0088c6] disabled:opacity-50 transition-all"
                >
                  Generar reporte cruzado
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ==================== EXECUTIVE KPI STRIP ==================== */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-[22px] bg-white dark:bg-[#101620] border border-slate-200 dark:border-slate-800 p-5 shadow-sm flex flex-col justify-between gap-3"
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#64748b] dark:text-[#94a3b8]">
              Total {effectiveMetricCol || "Métrica"}
            </span>
            <div className="w-9 h-9 rounded-xl bg-[#009fe3]/10 text-[#009fe3] flex items-center justify-center">
              <DollarSign className="w-4 h-4" />
            </div>
          </div>
          <div>
            <p className="text-2xl sm:text-3xl font-black text-[#0f172a] dark:text-white tracking-tight">
              {formatSmartNumber(kpis.primarySum, effectiveMetricCol)}
            </p>
            <p className="text-[11px] font-semibold text-emerald-600 dark:text-emerald-400 mt-1 flex items-center gap-1">
              <ArrowUpRight className="w-3.5 h-3.5" />
              <span>
                {activeDataset?.isDemo ? "Datos de demostración QM" : `Fuente: ${activeDataset?.name}`}
              </span>
            </p>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.05 }}
          className="rounded-[22px] bg-white dark:bg-[#101620] border border-slate-200 dark:border-slate-800 p-5 shadow-sm flex flex-col justify-between gap-3"
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#64748b] dark:text-[#94a3b8]">
              {effectiveCompareCol ? `Total ${effectiveCompareCol}` : "Máximo por Registro"}
            </span>
            <div className="w-9 h-9 rounded-xl bg-slate-100 dark:bg-slate-800 text-[#2d3139] dark:text-slate-200 flex items-center justify-center">
              <BarChart3 className="w-4 h-4" />
            </div>
          </div>
          <div>
            <p className="text-2xl sm:text-3xl font-black text-[#0f172a] dark:text-white tracking-tight">
              {effectiveCompareCol
                ? formatSmartNumber(kpis.compareSum, effectiveCompareCol)
                : formatSmartNumber(kpis.maxVal, effectiveMetricCol)}
            </p>
            <p className="text-[11px] font-semibold text-[#64748b] dark:text-[#94a3b8] mt-1">
              {kpis.marginPct !== null
                ? `Diferencia neta: ${kpis.marginPct.toFixed(1)}% (${formatSmartNumber(
                    kpis.diff,
                    effectiveMetricCol
                  )})`
                : "Valor más alto en la tabla actual"}
            </p>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="rounded-[22px] bg-white dark:bg-[#101620] border border-slate-200 dark:border-slate-800 p-5 shadow-sm flex flex-col justify-between gap-3"
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#64748b] dark:text-[#94a3b8]">
              Ticket / Promedio
            </span>
            <div className="w-9 h-9 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
              <FileText className="w-4 h-4" />
            </div>
          </div>
          <div>
            <p className="text-2xl sm:text-3xl font-black text-[#0f172a] dark:text-white tracking-tight">
              {formatSmartNumber(kpis.avg, effectiveMetricCol)}
            </p>
            <p className="text-[11px] font-semibold text-[#64748b] dark:text-[#94a3b8] mt-1">
              Sobre <strong>{kpis.rowCount}</strong> registros filtrados
            </p>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
          className="rounded-[22px] bg-gradient-to-br from-[#009fe3] to-[#0284c7] text-white p-5 shadow-lg shadow-[#009fe3]/20 flex flex-col justify-between gap-3"
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-black uppercase tracking-wider text-white/85">
              Agenda Web en Vivo
            </span>
            <div className="w-9 h-9 rounded-xl bg-white/20 flex items-center justify-center">
              <Calendar className="w-4 h-4 text-white" />
            </div>
          </div>
          <div>
            <p className="text-2xl sm:text-3xl font-black tracking-tight">
              {liveAppointmentsCount} {liveAppointmentsCount === 1 ? "cita" : "citas"}
            </p>
            <p className="text-[11px] font-semibold text-white/85 mt-1">
              Est. agendado: ${liveAppointmentsEstimatedRevenue.toLocaleString("es-CL")} (Supabase)
            </p>
          </div>
        </motion.div>
      </div>

      {/* ==================== INTERACTIVE BI CONFIG BAR ==================== */}
      <div className="rounded-[20px] bg-[#f8fafc] dark:bg-[#101620] border border-slate-200 dark:border-slate-800 p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-[#0f172a] dark:text-white shrink-0">
          <SlidersHorizontal className="w-4 h-4 text-[#009fe3]" />
          <span>Dimensiones y Métricas:</span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 lg:flex lg:flex-wrap items-center gap-2.5 flex-1">
          <select
            value={effectiveGroupCol}
            onChange={(e) => setSelectedGroupCol(e.target.value)}
            className="h-9 px-3 rounded-xl bg-white dark:bg-[#161e2c] border border-slate-200 dark:border-slate-700 text-xs font-bold"
            title="Eje X / Agrupar gráfico principal por"
          >
            {allColumns.map((c) => (
              <option key={c} value={c}>
                Eje X: {c}
              </option>
            ))}
          </select>

          <select
            value={effectiveSecondaryGroupCol}
            onChange={(e) => {
              setSelectedSecondaryGroupCol(e.target.value);
              setCategoryFilterVal("ALL");
            }}
            className="h-9 px-3 rounded-xl bg-white dark:bg-[#161e2c] border border-slate-200 dark:border-slate-700 text-xs font-bold"
            title="Categoría para gráfico circular y ranking"
          >
            {allColumns.map((c) => (
              <option key={c} value={c}>
                Categoría: {c}
              </option>
            ))}
          </select>

          {numericColumns.length > 0 && (
            <select
              value={effectiveMetricCol}
              onChange={(e) => setSelectedMetricCol(e.target.value)}
              className="h-9 px-3 rounded-xl bg-white dark:bg-[#161e2c] border border-slate-200 dark:border-slate-700 text-xs font-bold text-[#009fe3]"
              title="Métrica principal"
            >
              {numericColumns.map((c) => (
                <option key={c} value={c}>
                  Métrica: {c}
                </option>
              ))}
            </select>
          )}

          {numericColumns.length > 1 && (
            <select
              value={effectiveCompareCol || "NONE"}
              onChange={(e) => setSelectedCompareCol(e.target.value)}
              className="h-9 px-3 rounded-xl bg-white dark:bg-[#161e2c] border border-slate-200 dark:border-slate-700 text-xs font-bold"
              title="Serie comparativa opcional"
            >
              <option value="NONE">Sin comparativa</option>
              {numericColumns.map((c) => (
                <option key={c} value={c}>
                  Comparar: {c}
                </option>
              ))}
            </select>
          )}

          <select
            value={aggregation}
            onChange={(e) => setAggregation(e.target.value as "sum" | "avg" | "count")}
            className="h-9 px-3 rounded-xl bg-white dark:bg-[#161e2c] border border-slate-200 dark:border-slate-700 text-xs font-bold"
          >
            <option value="sum">Suma total</option>
            <option value="avg">Promedio</option>
            <option value="count">Conteo filas</option>
          </select>
        </div>
      </div>

      {/* Quick Category Filter Pills */}
      {filterOptions.length > 1 && (
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
          <button
            type="button"
            onClick={() => {
              setCategoryFilterVal("ALL");
              setPage(1);
            }}
            className={`px-3.5 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition-all ${
              categoryFilterVal === "ALL"
                ? "bg-[#009fe3] text-white shadow-sm"
                : "bg-slate-100 dark:bg-[#161e2c] text-[#475569] dark:text-[#94a3b8]"
            }`}
          >
            Todo ({effectiveSecondaryGroupCol})
          </button>
          {filterOptions.map((opt) => (
            <button
              key={opt}
              type="button"
              onClick={() => {
                setCategoryFilterVal(opt);
                setPage(1);
              }}
              className={`px-3.5 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition-all ${
                categoryFilterVal === opt
                  ? "bg-[#009fe3] text-white shadow-sm"
                  : "bg-slate-100 dark:bg-[#161e2c] text-[#475569] dark:text-[#94a3b8] hover:text-[#0f172a]"
              }`}
            >
              {opt}
            </button>
          ))}
        </div>
      )}

      {/* ==================== INTERACTIVE CHARTS GRID ==================== */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Chart 1: Main Trend / Comparison (8 cols) */}
        <div className="lg:col-span-8 rounded-[24px] bg-white dark:bg-[#101620] border border-slate-200 dark:border-slate-800 p-5 sm:p-6 shadow-sm space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-base font-black text-[#0f172a] dark:text-white">
                {effectiveMetricCol || "Registros"} por {effectiveGroupCol || "Categoría"}
              </h3>
              <p className="text-xs text-[#64748b] dark:text-[#94a3b8]">
                {effectiveCompareCol
                  ? `Comparativa en tiempo real: ${effectiveMetricCol} vs ${effectiveCompareCol}`
                  : "Evolución y distribución agregada"}
              </p>
            </div>

            <div className="inline-flex p-1 rounded-full bg-slate-100 dark:bg-[#161e2c] border border-slate-200 dark:border-slate-800">
              <button
                type="button"
                onClick={() => setChartType("area")}
                className={`px-3 py-1 rounded-full text-[11px] font-bold transition-all ${
                  chartType === "area"
                    ? "bg-[#009fe3] text-white"
                    : "text-[#64748b] dark:text-[#94a3b8]"
                }`}
              >
                Área
              </button>
              <button
                type="button"
                onClick={() => setChartType("bar")}
                className={`px-3 py-1 rounded-full text-[11px] font-bold transition-all ${
                  chartType === "bar"
                    ? "bg-[#009fe3] text-white"
                    : "text-[#64748b] dark:text-[#94a3b8]"
                }`}
              >
                Barras
              </button>
            </div>
          </div>

          <div className="h-[300px] sm:h-[340px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              {chartType === "area" ? (
                <AreaChart data={primaryChartData} margin={{ top: 10, right: 12, left: 0, bottom: 0 }}>
                  <defs>
                    <linearGradient id="qmCyanGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#009fe3" stopOpacity={0.35} />
                      <stop offset="95%" stopColor="#009fe3" stopOpacity={0.02} />
                    </linearGradient>
                    <linearGradient id="qmSlateGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#2d3139" stopOpacity={0.25} />
                      <stop offset="95%" stopColor="#2d3139" stopOpacity={0.02} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#94a3b8" strokeOpacity={0.2} />
                  <XAxis
                    dataKey="name"
                    tick={{ fontSize: 11, fill: "#64748b" }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    tickFormatter={formatCompactAxis}
                    tick={{ fontSize: 11, fill: "#64748b" }}
                    axisLine={false}
                    tickLine={false}
                    width={58}
                  />
                  <Tooltip
                    formatter={(val, name) => [
                      formatSmartNumber(Number(val ?? 0), String(name)),
                      String(name),
                    ]}
                    contentStyle={{
                      borderRadius: "14px",
                      border: "1px solid #e2e8f0",
                      backgroundColor: "rgba(255,255,255,0.97)",
                      color: "#0f172a",
                      fontSize: "12px",
                      fontWeight: 700,
                      boxShadow: "0 10px 25px -5px rgba(0,0,0,0.12)",
                    }}
                  />
                  <Legend wrapperStyle={{ fontSize: "12px", fontWeight: 700 }} />
                  <Area
                    type="monotone"
                    dataKey="primary"
                    name={effectiveMetricCol || "Total"}
                    stroke="#009fe3"
                    strokeWidth={3}
                    fill="url(#qmCyanGrad)"
                  />
                  {effectiveCompareCol && (
                    <Area
                      type="monotone"
                      dataKey="compare"
                      name={effectiveCompareCol}
                      stroke="#2d3139"
                      strokeWidth={2.5}
                      fill="url(#qmSlateGrad)"
                    />
                  )}
                </AreaChart>
              ) : (
                <BarChart data={primaryChartData} margin={{ top: 10, right: 12, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#94a3b8" strokeOpacity={0.2} />
                  <XAxis
                    dataKey="name"
                    tick={{ fontSize: 11, fill: "#64748b" }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    tickFormatter={formatCompactAxis}
                    tick={{ fontSize: 11, fill: "#64748b" }}
                    axisLine={false}
                    tickLine={false}
                    width={58}
                  />
                  <Tooltip
                    formatter={(val, name) => [
                      formatSmartNumber(Number(val ?? 0), String(name)),
                      String(name),
                    ]}
                    contentStyle={{
                      borderRadius: "14px",
                      border: "1px solid #e2e8f0",
                      backgroundColor: "rgba(255,255,255,0.97)",
                      color: "#0f172a",
                      fontSize: "12px",
                      fontWeight: 700,
                    }}
                  />
                  <Legend wrapperStyle={{ fontSize: "12px", fontWeight: 700 }} />
                  <Bar
                    dataKey="primary"
                    name={effectiveMetricCol || "Total"}
                    fill="#009fe3"
                    radius={[8, 8, 0, 0]}
                  />
                  {effectiveCompareCol && (
                    <Bar
                      dataKey="compare"
                      name={effectiveCompareCol}
                      fill="#2d3139"
                      radius={[8, 8, 0, 0]}
                    />
                  )}
                </BarChart>
              )}
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 2: Donut Distribution (4 cols) */}
        <div className="lg:col-span-4 rounded-[24px] bg-white dark:bg-[#101620] border border-slate-200 dark:border-slate-800 p-5 sm:p-6 shadow-sm flex flex-col justify-between space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-black text-[#0f172a] dark:text-white">
                Participación por {effectiveSecondaryGroupCol || "Área"}
              </h3>
              <p className="text-xs text-[#64748b] dark:text-[#94a3b8]">
                Peso relativo sobre el total
              </p>
            </div>
            <PieChartIcon className="w-4 h-4 text-[#009fe3]" />
          </div>

          <div className="h-[220px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={secondaryChartData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={56}
                  outerRadius={86}
                  paddingAngle={3}
                >
                  {secondaryChartData.map((_, i) => (
                    <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(val) =>
                    formatSmartNumber(Number(val ?? 0), effectiveMetricCol)
                  }
                  contentStyle={{
                    borderRadius: "12px",
                    border: "1px solid #e2e8f0",
                    backgroundColor: "rgba(255,255,255,0.97)",
                    color: "#0f172a",
                    fontSize: "12px",
                    fontWeight: 700,
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>

          {/* Crisp Custom Legend */}
          <div className="space-y-2 max-h-[140px] overflow-y-auto pr-1">
            {secondaryChartData.slice(0, 6).map((item, idx) => {
              const pct = secondaryTotal > 0 ? (item.value / secondaryTotal) * 100 : 0;
              return (
                <div key={item.name} className="flex items-center justify-between text-xs gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      className="w-2.5 h-2.5 rounded-full shrink-0"
                      style={{ backgroundColor: CHART_COLORS[idx % CHART_COLORS.length] }}
                    />
                    <span className="font-semibold text-[#334155] dark:text-slate-300 truncate">
                      {item.name}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="font-black text-[#0f172a] dark:text-white">
                      {pct.toFixed(1)}%
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* ==================== INTERACTIVE DATA EXPLORER TABLE ==================== */}
      <div className="rounded-[24px] bg-white dark:bg-[#101620] border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
        <div className="p-4 sm:p-5 border-b border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <TableIcon className="w-4 h-4 text-[#009fe3]" />
            <h3 className="text-sm sm:text-base font-black text-[#0f172a] dark:text-white">
              Detalle de Datos ({filteredRows.length} filas)
            </h3>
          </div>

          <div className="relative w-full sm:w-72">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Buscar en cualquier columna..."
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setPage(1);
              }}
              className="w-full h-9 pl-9 pr-3 rounded-full bg-slate-50 dark:bg-[#161e2c] border border-slate-200 dark:border-slate-700 text-base sm:text-xs focus:outline-none focus:border-[#009fe3]"
            />
          </div>
        </div>

        {/* Mobile Stacked Data Cards */}
        <div className="md:hidden divide-y divide-slate-100 dark:divide-slate-800">
          {pagedRows.map((row, idx) => (
            <div key={idx} className="p-4 space-y-1.5 text-xs">
              {visibleTableCols.slice(0, 5).map((col) => {
                const raw = row[col];
                const num = numericColumns.includes(col) ? parseNumericValue(raw) : null;
                return (
                  <div key={col} className="flex items-center justify-between gap-3">
                    <span className="font-bold text-slate-400 uppercase text-[10px]">
                      {col}
                    </span>
                    <span className="font-semibold text-[#0f172a] dark:text-white text-right truncate max-w-[65%]">
                      {num !== null ? formatSmartNumber(num, col) : String(raw ?? "-")}
                    </span>
                  </div>
                );
              })}
            </div>
          ))}
        </div>

        {/* Desktop Data Table */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#f8fafc] dark:bg-[#161e2c] text-[#475569] dark:text-[#94a3b8] uppercase font-bold tracking-wider border-b border-slate-200 dark:border-slate-800">
              <tr>
                {visibleTableCols.map((col) => (
                  <th key={col} className="py-3 px-4 whitespace-nowrap">
                    {col}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
              {pagedRows.map((row, rIdx) => (
                <tr
                  key={rIdx}
                  className="hover:bg-slate-50 dark:hover:bg-white/[0.02] transition-colors"
                >
                  {visibleTableCols.map((col) => {
                    const raw = row[col];
                    const num = numericColumns.includes(col) ? parseNumericValue(raw) : null;
                    return (
                      <td
                        key={col}
                        className={`py-3 px-4 whitespace-nowrap ${
                          col === effectiveMetricCol
                            ? "font-black text-[#009fe3]"
                            : "text-[#0f172a] dark:text-slate-200 font-medium"
                        }`}
                      >
                        {num !== null ? formatSmartNumber(num, col) : String(raw ?? "-")}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="p-4 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between text-xs font-semibold text-[#64748b] dark:text-[#94a3b8]">
            <span>
              Página {safePage} de {totalPages}
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={safePage <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="px-3 py-1 rounded-full bg-slate-100 dark:bg-slate-800 disabled:opacity-40 hover:bg-[#009fe3] hover:text-white transition-colors"
              >
                Anterior
              </button>
              <button
                type="button"
                disabled={safePage >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                className="px-3 py-1 rounded-full bg-slate-100 dark:bg-slate-800 disabled:opacity-40 hover:bg-[#009fe3] hover:text-white transition-colors"
              >
                Siguiente
              </button>
            </div>
          </div>
        )}
      </div>
        </div>
      )}
    </div>
  );
}
