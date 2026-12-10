"use client";

import { useState, useMemo, useRef, useEffect, useCallback } from "react";
import Image from "next/image";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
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
  ReferenceLine,
  Line,
  ComposedChart,
  LabelList,
} from "recharts";
import {
  Upload,
  Download,
  FileDown,
  Printer,
  Droplets,
  AlertTriangle,
  CheckCircle2,
  FileSpreadsheet,
  Search,
  RotateCcw,
  ShieldAlert,
  TrendingUp,
  TrendingDown,
  Minus,
  Gauge,
  DollarSign,
  SlidersHorizontal,
  Info,
  Sparkles,
  Car,
  Wrench,
  Layers,
  Activity,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  X,
  Calendar,
} from "lucide-react";
import {
  type OilAnalyticsReport,
  type RawCsvTable,
  type CsvKind,
  type TimeGranularity,
  parseSemicolonCsvText,
  detectCsvKind,
  buildOilAnalyticsReport,
  buildEvolutionSeries,
  computePeriodComparison,
  exportOilReportToExcel,
  exportOilOrdersToCsv,
} from "@/lib/oilAnalytics";
import {
  getPublishedOilReportAction,
  savePublishedOilReportAction,
  deletePublishedOilReportAction,
} from "@/app/actions/reports";
import { AnimatedNumber } from "@/components/oil/AnimatedNumber";
import { LiquidOilGauge } from "@/components/oil/LiquidOilGauge";
import { OilDashboardSkeleton } from "@/components/oil/OilDashboardSkeleton";

const EMPTY_REPORT: OilAnalyticsReport = {
  isDemo: false,
  loadedFiles: {},
  dateRange: { from: "-", to: "-", fromIso: "2026-01-01", toIso: "2026-01-01", totalDays: 1 },
  oils: [],
  barrelCycles: [],
  monthlySeries: [],
  orders: [],
  auditIssues: [],
  summary: {
    totalActiveOils: 0,
    totalLitersSinceRestock: 0,
    totalLitersFullPeriod: 0,
    totalSaleSinceRestock: 0,
    totalCostSinceRestock: 0,
    totalSaleFullPeriod: 0,
    totalCostFullPeriod: 0,
    totalManualEntries: 0,
    totalNotDeductedLiters: 0,
    totalRoundingInflationLiters: 0,
    totalNotDeductedRows: 0,
    totalRoundingRows: 0,
  },
};

// Strict QM Telemetry Palette: Green predominant for consumption, QM Cyan for brand, Charcoal/Slate neutral. ZERO orange/amber.
const DONUT_COLORS = [
  "#10b981", // Emerald 500 (Primary consumption)
  "#009fe3", // QM Corporate Cyan
  "#059669", // Emerald 600
  "#2d3139", // QM Charcoal
  "#38bdf8", // Sky 400
  "#34d399", // Emerald 400
  "#64748b", // Slate 500
  "#0f766e", // Teal 700
];

type SortColumn = "date" | "vehicle" | "oil" | "qty" | "cost" | "sale" | "margin";

function fmtCLP(val: number): string {
  return `$${Math.round(val).toLocaleString("es-CL")}`;
}

function fmtNum(val: number, decimals = 1): string {
  return val.toLocaleString("es-CL", {
    minimumFractionDigits: 0,
    maximumFractionDigits: decimals,
  });
}

function DeltaBadge({
  delta,
  label = "vs período ant.",
}: {
  delta: number | null;
  label?: string;
}) {
  if (delta === null) {
    return (
      <span className="inline-flex items-center gap-1 text-[10.5px] font-semibold px-2 py-0.5 rounded-full bg-[var(--surface-3)] text-[var(--text-2)]">
        <Minus className="w-3 h-3" />
        <span>Sin base ant.</span>
      </span>
    );
  }
  if (Math.abs(delta) < 0.05) {
    return (
      <span
        title="Variación estadística sin cambio respecto al período anterior equivalente"
        className="inline-flex items-center gap-1 text-[10.5px] font-bold px-2 py-0.5 rounded-full bg-[var(--surface-3)] text-[var(--text-2)]"
      >
        <Minus className="w-3 h-3" />
        <span>0,0% {label}</span>
      </span>
    );
  }
  const isUp = delta > 0;
  return (
    <span
      title="Variación estadística respecto al período anterior equivalente (no constituye alerta operativa)"
      className={`inline-flex items-center gap-1 text-[10.5px] font-bold px-2 py-0.5 rounded-full ${
        isUp
          ? "bg-emerald-500/12 text-emerald-700 dark:text-emerald-400"
          : "bg-red-500/12 text-red-600 dark:text-red-400"
      }`}
    >
      {isUp ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
      <span className="tabular-nums">
        {isUp ? "+" : ""}
        {delta.toLocaleString("es-CL", { maximumFractionDigits: 1 })}%
      </span>
      <span className="font-medium opacity-80 hidden sm:inline">{label}</span>
    </span>
  );
}

function MiniSparkline({
  data,
  stroke = "#10b981",
}: {
  data: { v: number }[];
  stroke?: string;
}) {
  if (data.length < 2) return null;
  return (
    <div className="h-9 w-24 shrink-0">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 2, right: 2, bottom: 2, left: 2 }}>
          <Area
            type="monotone"
            dataKey="v"
            stroke={stroke}
            strokeWidth={2}
            fill={stroke}
            fillOpacity={0.14}
            isAnimationActive={false}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

function CardCaption({ text }: { text: string }) {
  return (
    <p className="text-[11.5px] text-[var(--text-2)] leading-relaxed flex items-start gap-1.5 mt-1">
      <Info className="w-3.5 h-3.5 text-[#009fe3] shrink-0 mt-0.5" />
      <span>{text}</span>
    </p>
  );
}

export function AdminOilReports({ canUploadData }: { canUploadData: boolean }) {
  const prefersReduced = useReducedMotion();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [loadedRaw, setLoadedRaw] = useState<{
    productos?: { fileName: string; table: RawCsvTable };
    movimientos?: { fileName: string; table: RawCsvTable };
    gastos?: { fileName: string; table: RawCsvTable };
  }>({});

  const [publishedReport, setPublishedReport] = useState<OilAnalyticsReport | null>(null);
  const [publishedMeta, setPublishedMeta] = useState<{
    publishedBy: string;
    publishedAt: string;
  } | null>(null);
  const [isLoadingInitial, setIsLoadingInitial] = useState(true);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isPublishing, setIsPublishing] = useState(false);
  const [uploadNotice, setUploadNotice] = useState<string | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const report = publishedReport ?? EMPTY_REPORT;

  // Global synchronized filters (persisted in URL search params)
  const [scope, setScope] = useState<"since_restock" | "full_period" | "custom">("since_restock");
  const [granularity, setGranularity] = useState<TimeGranularity>("monthly");
  const [dateFrom, setDateFrom] = useState<string>("");
  const [dateTo, setDateTo] = useState<string>("");
  const [selectedOilCode, setSelectedOilCode] = useState<string>("ALL");
  const [selectedViscosity, setSelectedViscosity] = useState<string>("ALL");
  const [selectedOilBrand, setSelectedOilBrand] = useState<string>("ALL");
  const [selectedVehicleBrand, setSelectedVehicleBrand] = useState<string>("ALL");
  const [selectedClient, setSelectedClient] = useState<string>("ALL");
  const [includeManual, setIncludeManual] = useState<boolean>(true);
  const [comparePrevious, setComparePrevious] = useState<boolean>(true);
  const [showMoreFilters, setShowMoreFilters] = useState<boolean>(false);

  // Visual chart view controls
  const [donutMode, setDonutMode] = useState<"oil" | "viscosity" | "brand" | "cost">("oil");
  const [rankingMetric, setRankingMetric] = useState<"liters" | "sale" | "ots">("liters");
  const [comparisonPanelTab, setComparisonPanelTab] = useState<"cycles" | "pricing">("cycles");
  const [auditTab, setAuditTab] = useState<
    "ALL" | "manual_typo" | "not_deducted" | "rounding_bug" | "negative_stock"
  >("ALL");

  // Detailed records table controls
  const [orderSearch, setOrderSearch] = useState("");
  const [sortCol, setSortCol] = useState<SortColumn>("date");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("desc");
  const [pageSize, setPageSize] = useState<number>(10);
  const [orderPage, setOrderPage] = useState(1);

  // Load latest published report from Supabase PostgreSQL + restore URL filters
  useEffect(() => {
    let active = true;
    (async () => {
      setIsLoadingInitial(true);
      const res = await getPublishedOilReportAction();
      if (!active) return;
      if (res.success && res.data) {
        setPublishedReport(res.data.report);
        setPublishedMeta({
          publishedBy: res.data.publishedBy,
          publishedAt: res.data.publishedAt,
        });
      }
      setIsLoadingInitial(false);
    })();

    try {
      const params = new URLSearchParams(window.location.search);
      const sc = params.get("oil_scope");
      if (sc === "since_restock" || sc === "full_period" || sc === "custom") setScope(sc);
      const gr = params.get("oil_gran");
      if (gr === "daily" || gr === "weekly" || gr === "monthly" || gr === "yearly") setGranularity(gr);
      if (params.get("oil_code")) setSelectedOilCode(params.get("oil_code")!);
      if (params.get("oil_visc")) setSelectedViscosity(params.get("oil_visc")!);
      if (params.get("oil_brand")) setSelectedOilBrand(params.get("oil_brand")!);
      if (params.get("veh_brand")) setSelectedVehicleBrand(params.get("veh_brand")!);
      if (params.get("oil_from")) setDateFrom(params.get("oil_from")!);
      if (params.get("oil_to")) setDateTo(params.get("oil_to")!);
      if (params.get("oil_cmp") === "0") setComparePrevious(false);
    } catch {
      // Ignore URL parse issues
    }

    return () => {
      active = false;
    };
  }, []);

  // Sync active filters to URL query params cleanly without triggering page reload
  useEffect(() => {
    try {
      const url = new URL(window.location.href);
      const setOrDelete = (k: string, v: string, def: string) => {
        if (!v || v === def) url.searchParams.delete(k);
        else url.searchParams.set(k, v);
      };
      setOrDelete("oil_scope", scope, "since_restock");
      setOrDelete("oil_gran", granularity, "monthly");
      setOrDelete("oil_code", selectedOilCode, "ALL");
      setOrDelete("oil_visc", selectedViscosity, "ALL");
      setOrDelete("oil_brand", selectedOilBrand, "ALL");
      setOrDelete("veh_brand", selectedVehicleBrand, "ALL");
      setOrDelete("oil_from", scope === "custom" ? dateFrom : "", "");
      setOrDelete("oil_to", scope === "custom" ? dateTo : "", "");
      setOrDelete("oil_cmp", comparePrevious ? "1" : "0", "1");
      window.history.replaceState(null, "", url.toString());
    } catch {
      // Ignore history API restrictions
    }
  }, [
    scope,
    granularity,
    selectedOilCode,
    selectedViscosity,
    selectedOilBrand,
    selectedVehicleBrand,
    dateFrom,
    dateTo,
    comparePrevious,
  ]);

  const handleFiles = async (files: FileList | null) => {
    if (!canUploadData || !files || files.length === 0) return;
    setUploadError(null);
    setUploadNotice(null);
    setIsProcessing(true);

    const nextRaw = { ...loadedRaw };
    const recognized: string[] = [];
    const unknownFiles: string[] = [];

    for (const file of Array.from(files)) {
      try {
        const text = await file.text();
        const table = parseSemicolonCsvText(text);
        const kind: CsvKind = detectCsvKind(table.headers);

        if (kind === "productos") {
          nextRaw.productos = { fileName: file.name, table };
          recognized.push(`Inventario (${file.name})`);
        } else if (kind === "movimientos") {
          nextRaw.movimientos = { fileName: file.name, table };
          recognized.push(`Kardex (${file.name})`);
        } else if (kind === "gastos") {
          nextRaw.gastos = { fileName: file.name, table };
          recognized.push(`OTs / Gastos (${file.name})`);
        } else {
          unknownFiles.push(file.name);
        }
      } catch {
        unknownFiles.push(file.name);
      }
    }

    if (unknownFiles.length > 0 && recognized.length === 0) {
      setIsProcessing(false);
      setUploadError(
        `Formato no reconocido en: ${unknownFiles.join(", ")}. Sube productos.csv, movimientos.csv o gastos.csv exportados desde Gestión Taller.`
      );
      return;
    }

    setLoadedRaw(nextRaw);
    const built = buildOilAnalyticsReport(nextRaw);
    setPublishedReport(built);
    setDateFrom(built.dateRange.fromIso);
    setDateTo(built.dateRange.toIso);
    setSelectedOilCode("ALL");
    setSelectedViscosity("ALL");
    setSelectedOilBrand("ALL");
    setSelectedVehicleBrand("ALL");
    setSelectedClient("ALL");
    setOrderPage(1);
    setIsProcessing(false);

    // Publish directly to Supabase PostgreSQL so Gerencia sees updated real data immediately
    setIsPublishing(true);
    const saveRes = await savePublishedOilReportAction(built);
    setIsPublishing(false);

    if (saveRes.success && saveRes.publishedBy && saveRes.publishedAt) {
      setPublishedMeta({
        publishedBy: saveRes.publishedBy,
        publishedAt: saveRes.publishedAt,
      });
      const msg = `Publicado en Supabase para Gerencia: ${recognized.join(" · ")}.`;
      setUploadNotice(
        unknownFiles.length > 0 ? `${msg} (Ignorado: ${unknownFiles.join(", ")})` : msg
      );
    } else {
      setUploadError(
        saveRes.error || "Los datos se procesaron localmente pero no se pudieron guardar en Supabase."
      );
    }
  };

  const resetAllFilters = useCallback(() => {
    setScope("since_restock");
    setGranularity("monthly");
    setSelectedOilCode("ALL");
    setSelectedViscosity("ALL");
    setSelectedOilBrand("ALL");
    setSelectedVehicleBrand("ALL");
    setSelectedClient("ALL");
    setIncludeManual(true);
    setDateFrom(report.dateRange.fromIso);
    setDateTo(report.dateRange.toIso);
    setOrderSearch("");
    setOrderPage(1);
  }, [report.dateRange.fromIso, report.dateRange.toIso]);

  const handleClearPublished = async () => {
    if (!canUploadData) return;
    if (!confirm("¿Seguro que deseas eliminar el reporte publicado para Gerencia?")) return;
    const res = await deletePublishedOilReportAction();
    if (!res.success) {
      setUploadError(res.error || "No se pudo eliminar el reporte.");
      return;
    }
    setLoadedRaw({});
    setPublishedReport(null);
    setPublishedMeta(null);
    setUploadNotice("Reporte eliminado de Supabase.");
    setUploadError(null);
  };

  // Dynamic filter option lists extracted strictly from real data
  const filterOptions = useMemo(() => {
    const viscosities = new Set<string>();
    const oilBrands = new Set<string>();
    const vehicleBrands = new Set<string>();
    const clients = new Set<string>();

    for (const o of report.oils) {
      if (o.viscosity) viscosities.add(o.viscosity);
      if (o.oilBrand) oilBrands.add(o.oilBrand);
    }
    for (const ord of report.orders) {
      if (ord.viscosity) viscosities.add(ord.viscosity);
      if (ord.oilBrand) oilBrands.add(ord.oilBrand);
      if (ord.brand) vehicleBrands.add(ord.brand);
      if (ord.client) clients.add(ord.client);
    }

    return {
      viscosities: Array.from(viscosities).sort(),
      oilBrands: Array.from(oilBrands).sort(),
      vehicleBrands: Array.from(vehicleBrands).sort(),
      clients: Array.from(clients).sort(),
    };
  }, [report.oils, report.orders]);

  // Filtered oils for Liquid Gauges & Catalog Metrics
  const filteredOils = useMemo(() => {
    return report.oils.filter((o) => {
      if (selectedOilCode !== "ALL" && o.code !== selectedOilCode) return false;
      if (selectedViscosity !== "ALL" && o.viscosity !== selectedViscosity) return false;
      if (selectedOilBrand !== "ALL" && o.oilBrand !== selectedOilBrand) return false;
      return true;
    });
  }, [report.oils, selectedOilCode, selectedViscosity, selectedOilBrand]);

  const activeOilCodesSet = useMemo(() => new Set(filteredOils.map((o) => o.code)), [filteredOils]);

  // Base non-date filter shared by current & previous period orders
  const matchesEntityFilters = useCallback(
    (o: OilAnalyticsReport["orders"][number]) => {
      if (o.isManual) {
        if (!includeManual) return false;
        if (selectedOilCode !== "ALL" && o.suspectedTargetCode !== selectedOilCode) return false;
      } else {
        if (!activeOilCodesSet.has(o.code)) return false;
      }
      if (selectedViscosity !== "ALL" && o.viscosity !== selectedViscosity) return false;
      if (selectedOilBrand !== "ALL" && o.oilBrand !== selectedOilBrand) return false;
      if (selectedVehicleBrand !== "ALL" && o.brand !== selectedVehicleBrand) return false;
      if (selectedClient !== "ALL" && o.client !== selectedClient) return false;
      return true;
    },
    [
      includeManual,
      selectedOilCode,
      activeOilCodesSet,
      selectedViscosity,
      selectedOilBrand,
      selectedVehicleBrand,
      selectedClient,
    ]
  );

  // Current window orders + apples-to-apples previous period orders (100% real data, zero invented numbers)
  const { currentOrders, comparisonCurrentOrders, previousOrders, comparisonLabel, activePeriodText } = useMemo(() => {
    const entityFiltered = report.orders.filter(matchesEntityFilters);

    if (scope === "custom" && (dateFrom || dateTo)) {
      const fromIso = dateFrom || report.dateRange.fromIso;
      const toIso = dateTo || report.dateRange.toIso;
      const fromTs = new Date(`${fromIso}T00:00:00`).getTime();
      const toTs = new Date(`${toIso}T23:59:59`).getTime();
      const spanMs = Math.max(86400000, toTs - fromTs);
      const prevEndTs = fromTs - 1;
      const prevStartTs = prevEndTs - spanMs;

      const cur = entityFiltered.filter((o) => o.ts >= fromTs && o.ts <= toTs);
      const prev = entityFiltered.filter((o) => o.ts >= prevStartTs && o.ts <= prevEndTs);
      return {
        currentOrders: cur,
        comparisonCurrentOrders: cur,
        previousOrders: prev,
        comparisonLabel: "vs rango equiv. ant.",
        activePeriodText: `${fromIso.split("-").reverse().join("-")} → ${toIso.split("-").reverse().join("-")}`,
      };
    }

    if (scope === "since_restock") {
      // Primary active oil restock date defines the uniform comparison window
      const leadOil =
        filteredOils.find((o) => o.isBarrel208 && o.lastRestockIso) ||
        filteredOils.find((o) => o.lastRestockIso);

      const cur = entityFiltered.filter((o) => {
        if (o.isManual) {
          if (!leadOil?.lastRestockIso) return true;
          const startTs = new Date(`${leadOil.lastRestockIso}T00:00:00`).getTime();
          return o.ts >= startTs;
        }
        return o.inSinceLastRestock;
      });

      if (leadOil?.lastRestockIso) {
        const startTs = new Date(`${leadOil.lastRestockIso}T00:00:00`).getTime();
        const endTs = new Date(`${report.dateRange.toIso}T23:59:59`).getTime();
        const spanMs = Math.max(86400000, endTs - startTs);
        const prevEndTs = startTs - 1;
        const prevStartTs = prevEndTs - spanMs;

        // Apples-to-apples comparison over the exact same span of days
        const curWindow = entityFiltered.filter((o) => o.ts >= startTs && o.ts <= endTs);
        const prevWindow = entityFiltered.filter((o) => o.ts >= prevStartTs && o.ts <= prevEndTs);
        return {
          currentOrders: cur,
          comparisonCurrentOrders: curWindow,
          previousOrders: prevWindow,
          comparisonLabel: `vs ${leadOil.daysSinceRestock}d previos`,
          activePeriodText: `Desde última carga (${leadOil.lastRestockDate} → ${report.dateRange.to})`,
        };
      }

      return {
        currentOrders: cur,
        comparisonCurrentOrders: cur,
        previousOrders: [] as OilAnalyticsReport["orders"],
        comparisonLabel: "sin ciclo previo",
        activePeriodText: `Desde última carga → ${report.dateRange.to}`,
      };
    }

    // Full period: compare 2nd half vs 1st half for statistical trend insight
    const fromTs = new Date(`${report.dateRange.fromIso}T00:00:00`).getTime();
    const toTs = new Date(`${report.dateRange.toIso}T23:59:59`).getTime();
    const midTs = fromTs + (toTs - fromTs) / 2;
    const secondHalf = entityFiltered.filter((o) => o.ts >= midTs);
    const firstHalf = entityFiltered.filter((o) => o.ts < midTs);
    return {
      currentOrders: entityFiltered,
      comparisonCurrentOrders: secondHalf,
      previousOrders: firstHalf,
      comparisonLabel: "2da vs 1ra mitad",
      activePeriodText: `${report.dateRange.from} → ${report.dateRange.to} (${report.dateRange.totalDays} días)`,
    };
  }, [report, matchesEntityFilters, scope, dateFrom, dateTo, filteredOils]);

  // Period Comparison KPIs (headline totals = currentOrders, % delta = apples-to-apples windows)
  const periodComparison = useMemo(() => {
    const headline = computePeriodComparison(currentOrders, [], "");
    const delta = computePeriodComparison(comparisonCurrentOrders, previousOrders, comparisonLabel);
    return {
      ...headline,
      hasComparison: delta.hasComparison,
      comparisonLabel: delta.comparisonLabel,
      litersDeltaPct: delta.litersDeltaPct,
      costDeltaPct: delta.costDeltaPct,
      saleDeltaPct: delta.saleDeltaPct,
      otsDeltaPct: delta.otsDeltaPct,
      vehiclesDeltaPct: delta.vehiclesDeltaPct,
      avgDeltaPct: delta.avgDeltaPct,
    };
  }, [currentOrders, comparisonCurrentOrders, previousOrders, comparisonLabel]);

  // Top Oil & Inventory Availability KPIs
  const topOilAndInventory = useMemo(() => {
    const byOil = new Map<string, { code: string; name: string; viscosity: string; liters: number }>();
    for (const o of currentOrders) {
      const k = o.isManual ? "MANUAL" : o.code;
      const cur = byOil.get(k);
      if (!cur) {
        byOil.set(k, {
          code: o.code,
          name: o.isManual ? "Manuales (Cod = 0)" : o.cleanName,
          viscosity: o.viscosity,
          liters: o.exactQty,
        });
      } else {
        cur.liters += o.exactQty;
      }
    }
    const sorted = Array.from(byOil.values()).sort((a, b) => b.liters - a.liters);
    const totalL = sorted.reduce((s, x) => s + x.liters, 0);
    const top = sorted[0] || null;

    const positiveStockTotal = filteredOils
      .filter((o) => o.stockActual > 0)
      .reduce((s, o) => s + o.stockActual, 0);
    const totalLeakage = filteredOils.reduce((s, o) => s + o.fugasLitrosNoRebajados, 0);
    const negativeCount = filteredOils.filter((o) => o.stockActual < 0).length;

    return {
      topOil: top,
      topSharePct: top && totalL > 0 ? Math.round((top.liters / totalL) * 1000) / 10 : 0,
      positiveStockTotal: Math.round(positiveStockTotal * 10) / 10,
      adjustedStockTotal: Math.round((positiveStockTotal - totalLeakage) * 10) / 10,
      totalLeakage: Math.round(totalLeakage * 10) / 10,
      negativeCount,
    };
  }, [currentOrders, filteredOils]);

  // Evolution Chart Series (Daily / Weekly / Monthly / Yearly + optional dashed previous period)
  const evolutionData = useMemo(() => {
    const evoCurrent =
      scope === "since_restock" && comparePrevious ? comparisonCurrentOrders : currentOrders;
    return buildEvolutionSeries(
      evoCurrent,
      scope === "full_period" ? [] : previousOrders,
      granularity,
      comparePrevious && scope !== "full_period"
    );
  }, [currentOrders, comparisonCurrentOrders, previousOrders, granularity, comparePrevious, scope]);

  // Sparkline series derived from evolution buckets
  const sparklines = useMemo(() => {
    const tail = evolutionData.slice(-8);
    return {
      liters: tail.map((b) => ({ v: b.liters })),
      cost: tail.map((b) => ({ v: b.cost })),
      ots: tail.map((b) => ({ v: b.ots })),
      avg: tail.map((b) => ({ v: b.ots > 0 ? Math.round((b.liters / b.ots) * 10) / 10 : 0 })),
    };
  }, [evolutionData]);

  // Donut Distribution Data (Oil / Viscosity / Oil Brand / Cost) with center total & click-to-filter
  const donutData = useMemo(() => {
    const map = new Map<string, { key: string; label: string; value: number; filterValue: string }>();
    for (const o of currentOrders) {
      let key = o.code;
      let label = o.isManual ? "Manuales (Cod = 0)" : o.cleanName;
      let filterValue = o.code;
      let metric = o.exactQty;

      if (donutMode === "viscosity") {
        key = o.viscosity;
        label = o.viscosity;
        filterValue = o.viscosity;
      } else if (donutMode === "brand") {
        key = o.oilBrand;
        label = o.oilBrand;
        filterValue = o.oilBrand;
      } else if (donutMode === "cost") {
        key = o.code;
        label = o.isManual ? "Manuales (Cod = 0)" : o.cleanName;
        filterValue = o.code;
        metric = o.totalCost;
      }

      const cur = map.get(key);
      if (!cur) map.set(key, { key, label, value: metric, filterValue });
      else cur.value += metric;
    }

    const list = Array.from(map.values())
      .map((x) => ({
        ...x,
        shortLabel: x.label.length > 24 ? `${x.label.slice(0, 24)}…` : x.label,
        value: Math.round(x.value * 10) / 10,
      }))
      .filter((x) => x.value > 0)
      .sort((a, b) => b.value - a.value);

    const total = list.reduce((s, x) => s + x.value, 0);
    return { list, total };
  }, [currentOrders, donutMode]);

  const handleDonutClick = (filterValue: string) => {
    if (donutMode === "viscosity") {
      setSelectedViscosity((prev) => (prev === filterValue ? "ALL" : filterValue));
    } else if (donutMode === "brand") {
      setSelectedOilBrand((prev) => (prev === filterValue ? "ALL" : filterValue));
    } else if (filterValue !== "0") {
      setSelectedOilCode((prev) => (prev === filterValue ? "ALL" : filterValue));
    }
    setOrderPage(1);
  };

  // Horizontal Ranking by Vehicle Brand (clickable to cross-filter!)
  const vehicleRanking = useMemo(() => {
    const map = new Map<
      string,
      { brand: string; liters: number; sale: number; cost: number; ots: number; vehicles: Set<string> }
    >();
    for (const o of currentOrders) {
      const b = o.brand || "SIN MARCA";
      const cur = map.get(b);
      if (!cur) {
        const s = new Set<string>();
        if (o.plate) s.add(o.plate);
        map.set(b, { brand: b, liters: o.exactQty, sale: o.totalSale, cost: o.totalCost, ots: 1, vehicles: s });
      } else {
        cur.liters += o.exactQty;
        cur.sale += o.totalSale;
        cur.cost += o.totalCost;
        cur.ots += 1;
        if (o.plate) cur.vehicles.add(o.plate);
      }
    }
    return Array.from(map.values())
      .map((x) => ({
        brand: x.brand,
        liters: Math.round(x.liters * 10) / 10,
        sale: Math.round(x.sale),
        cost: Math.round(x.cost),
        ots: x.ots,
        vehicles: x.vehicles.size,
        displayVal: rankingMetric === "liters" ? Math.round(x.liters * 10) / 10 : rankingMetric === "sale" ? Math.round(x.sale) : x.ots,
      }))
      .sort((a, b) => b.displayVal - a.displayVal)
      .slice(0, 8);
  }, [currentOrders, rankingMetric]);

  // Barrel cycles & Pricing evolution data
  const visibleCycles = useMemo(() => {
    return report.barrelCycles.filter((c) => {
      if (selectedOilCode !== "ALL") return c.oilCode === selectedOilCode;
      return activeOilCodesSet.has(c.oilCode);
    });
  }, [report.barrelCycles, selectedOilCode, activeOilCodesSet]);

  const pricingOil = useMemo(() => {
    if (selectedOilCode !== "ALL") {
      return report.oils.find((o) => o.code === selectedOilCode) || report.oils[0];
    }
    return filteredOils.find((o) => o.isBarrel208) || filteredOils[0] || report.oils[0];
  }, [report.oils, filteredOils, selectedOilCode]);

  const pricingSeries = useMemo(() => {
    if (!pricingOil) return [];
    return report.monthlySeries
      .filter((m) => m.oilCode === pricingOil.code && m.avgUnitCost > 10)
      .sort((a, b) => a.monthKey.localeCompare(b.monthKey));
  }, [report.monthlySeries, pricingOil]);

  // Automatic Statistical Conclusions (strictly factual, derived from real data)
  const statisticalInsights = useMemo(() => {
    const insights: { title: string; body: string; tag: string }[] = [];

    if (topOilAndInventory.topOil && periodComparison.currentLiters > 0) {
      insights.push({
        tag: "Concentración",
        title: `${topOilAndInventory.topOil.viscosity} lidera el taller (${fmtNum(topOilAndInventory.topSharePct, 1)}%)`,
        body: `"${topOilAndInventory.topOil.name}" concentra ${fmtNum(topOilAndInventory.topOil.liters, 1)} L de los ${fmtNum(periodComparison.currentLiters, 1)} L filtrados.`,
      });
    }

    if (pricingSeries.length >= 2) {
      const first = pricingSeries[0];
      const last = pricingSeries[pricingSeries.length - 1];
      if (first.avgUnitCost > 0 && last.avgUnitCost !== first.avgUnitCost) {
        const pct = Math.round(((last.avgUnitCost - first.avgUnitCost) / first.avgUnitCost) * 1000) / 10;
        insights.push({
          tag: "Evolución de costos",
          title: `Costo unitario ${pricingOil?.code}: ${pct > 0 ? "+" : ""}${fmtNum(pct, 1)}% en el período`,
          body: `Pasó de ${fmtCLP(first.avgUnitCost)}/L (${first.monthLabel}) a ${fmtCLP(last.avgUnitCost)}/L (${last.monthLabel}), situando el margen actual en ${fmtNum(last.marginPct, 1)}%.`,
        });
      }
    }

    const leadBarrel = filteredOils.find((o) => o.isBarrel208 && o.hasRestockInPeriod);
    if (leadBarrel) {
      insights.push({
        tag: "Reposición",
        title:
          leadBarrel.estimatedDaysLeft !== null
            ? `Autonomía teórica del barril ${leadBarrel.code}: ~${leadBarrel.estimatedDaysLeft} días`
            : `Barril ${leadBarrel.code} sin stock teórico disponible`,
        body: `Desde la carga del ${leadBarrel.lastRestockDate} (+${leadBarrel.lastRestockQty} L) registra ${fmtNum(leadBarrel.kardexNetSinceRestock, 1)} L consumidos a ${fmtNum(leadBarrel.dailyRateSinceRestock, 2)} L/día.${
          leadBarrel.fugasLitrosNoRebajados > 0
            ? ` Considerando ${fmtNum(leadBarrel.fugasLitrosNoRebajados, 1)} L sin rebaje, el físico estimado es ${fmtNum(leadBarrel.stockAjustadoPorFugas, 1)} L.`
            : ""
        }`,
      });
    }

    if (periodComparison.hasComparison && periodComparison.litersDeltaPct !== null) {
      const d = periodComparison.litersDeltaPct;
      insights.push({
        tag: "Variación estadística",
        title: `Consumo ${d > 0 ? "aumentó" : d < 0 ? "disminuyó" : "se mantuvo"} ${d > 0 ? "+" : ""}${fmtNum(d, 1)}% (${periodComparison.comparisonLabel})`,
        body:
          d < 0
            ? "Una menor variación de volumen respecto al período anterior refleja menor flujo de mantenciones o cambios de mezcla, no necesariamente una incidencia operativa."
            : "El incremento de volumen acompaña la actividad de órdenes de trabajo registradas en la ventana comparada.",
      });
    }

    return insights;
  }, [topOilAndInventory, periodComparison, pricingSeries, pricingOil, filteredOils]);

  // Filtered audit issues
  const visibleAuditIssues = useMemo(() => {
    return report.auditIssues.filter((a) => {
      if (auditTab !== "ALL" && a.type !== auditTab) return false;
      if (selectedOilCode !== "ALL" && a.code && a.code !== "0" && a.code !== selectedOilCode) {
        return false;
      }
      return true;
    });
  }, [report.auditIssues, auditTab, selectedOilCode]);

  // Active filter chips for visual clarity
  const activeFilterChips = useMemo(() => {
    const chips: { key: string; label: string; clear: () => void }[] = [];
    if (scope !== "since_restock") {
      chips.push({
        key: "scope",
        label: scope === "full_period" ? "Período completo" : `Rango: ${dateFrom} a ${dateTo}`,
        clear: () => setScope("since_restock"),
      });
    }
    if (selectedOilCode !== "ALL") {
      chips.push({
        key: "oil",
        label: `Aceite: ${selectedOilCode}`,
        clear: () => setSelectedOilCode("ALL"),
      });
    }
    if (selectedViscosity !== "ALL") {
      chips.push({
        key: "visc",
        label: `Viscosidad: ${selectedViscosity}`,
        clear: () => setSelectedViscosity("ALL"),
      });
    }
    if (selectedOilBrand !== "ALL") {
      chips.push({
        key: "obrand",
        label: `Marca aceite: ${selectedOilBrand}`,
        clear: () => setSelectedOilBrand("ALL"),
      });
    }
    if (selectedVehicleBrand !== "ALL") {
      chips.push({
        key: "vbrand",
        label: `Vehículo: ${selectedVehicleBrand}`,
        clear: () => setSelectedVehicleBrand("ALL"),
      });
    }
    if (selectedClient !== "ALL") {
      chips.push({
        key: "client",
        label: `Cliente: ${selectedClient.slice(0, 20)}`,
        clear: () => setSelectedClient("ALL"),
      });
    }
    if (!includeManual) {
      chips.push({
        key: "manual",
        label: "Sin manuales Cod=0",
        clear: () => setIncludeManual(true),
      });
    }
    return chips;
  }, [
    scope,
    dateFrom,
    dateTo,
    selectedOilCode,
    selectedViscosity,
    selectedOilBrand,
    selectedVehicleBrand,
    selectedClient,
    includeManual,
  ]);

  // Searchable & Sortable Orders Table
  const handleSort = (col: SortColumn) => {
    if (sortCol === col) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortCol(col);
      setSortDir("desc");
    }
    setOrderPage(1);
  };

  const processedOrders = useMemo(() => {
    const q = orderSearch.trim().toLowerCase();
    const filtered = !q
      ? currentOrders
      : currentOrders.filter(
          (o) =>
            o.folio.toLowerCase().includes(q) ||
            o.plate.toLowerCase().includes(q) ||
            o.brand.toLowerCase().includes(q) ||
            o.model.toLowerCase().includes(q) ||
            o.client.toLowerCase().includes(q) ||
            o.rawName.toLowerCase().includes(q) ||
            o.viscosity.toLowerCase().includes(q) ||
            o.code.toLowerCase().includes(q)
        );

    const mul = sortDir === "asc" ? 1 : -1;
    return [...filtered].sort((a, b) => {
      switch (sortCol) {
        case "date":
          return (a.ts - b.ts) * mul;
        case "vehicle":
          return `${a.brand} ${a.model}`.localeCompare(`${b.brand} ${b.model}`) * mul;
        case "oil":
          return a.cleanName.localeCompare(b.cleanName) * mul;
        case "qty":
          return (a.exactQty - b.exactQty) * mul;
        case "cost":
          return (a.totalCost - b.totalCost) * mul;
        case "sale":
          return (a.totalSale - b.totalSale) * mul;
        case "margin":
          return (a.margin - b.margin) * mul;
      }
    });
  }, [currentOrders, orderSearch, sortCol, sortDir]);

  const totalOrderPages = Math.max(1, Math.ceil(processedOrders.length / pageSize));
  const safeOrderPage = Math.min(orderPage, totalOrderPages);
  const paginatedOrders = processedOrders.slice(
    (safeOrderPage - 1) * pageSize,
    safeOrderPage * pageSize
  );

  const SortIcon = ({ col }: { col: SortColumn }) => {
    if (sortCol !== col) return <ArrowUpDown className="w-3 h-3 opacity-40" />;
    return sortDir === "asc" ? (
      <ArrowUp className="w-3 h-3 text-[#009fe3]" />
    ) : (
      <ArrowDown className="w-3 h-3 text-[#009fe3]" />
    );
  };

  if (isLoadingInitial || isProcessing) {
    return <OilDashboardSkeleton />;
  }

  // Empty state when no real report has been published to Supabase yet (zero fake Demo data)
  if (!publishedReport) {
    return (
      <div className="rounded-[24px] bg-[var(--surface)] border border-[var(--line)] p-8 sm:p-12 shadow-xs text-center max-w-2xl mx-auto my-6 space-y-5">
        <div className="relative h-12 w-32 mx-auto bg-white rounded-xl px-2.5 py-1.5 border border-[var(--line)]">
          <Image src="/logo-qm.png" alt="Quality Maule SpA" fill sizes="128px" className="object-contain p-1" />
        </div>
        <div className="space-y-1.5">
          <h2 className="text-xl font-black text-[var(--text)]">
            {canUploadData
              ? "Aún no hay un reporte de aceites publicado"
              : "Reporte en preparación"}
          </h2>
          <p className="text-sm text-[var(--text-2)] max-w-md mx-auto">
            {canUploadData
              ? "Sube los 3 archivos CSV exportados de Gestión Taller (productos.csv, movimientos.csv y gastos.csv) para publicarlos en Supabase y habilitarlos a Gerencia."
              : "El equipo de Informática (Super Admin) aún no ha publicado la última actualización de datos de consumo de aceites."}
          </p>
        </div>

        {canUploadData && (
          <div className="pt-2">
            <input
              ref={fileInputRef}
              type="file"
              multiple
              accept=".csv,text/csv"
              className="hidden"
              onChange={(e) => {
                handleFiles(e.target.files);
                e.target.value = "";
              }}
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-2 h-11 px-6 rounded-full text-xs font-bold uppercase tracking-wider text-white bg-[#009fe3] hover:bg-[#0088c6] shadow-md shadow-[#009fe3]/25 transition-all cursor-pointer"
            >
              <Upload className="w-4 h-4" />
              <span>Cargar y Publicar CSVs</span>
            </button>
            {uploadError && (
              <p className="mt-3 text-xs font-semibold text-red-600 dark:text-red-400">{uploadError}</p>
            )}
          </div>
        )}
      </div>
    );
  }

  const publishedDateFormatted = publishedMeta?.publishedAt
    ? new Date(publishedMeta.publishedAt).toLocaleString("es-CL", {
        timeZone: "America/Santiago",
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      })
    : null;

  const cardMotion = (delay = 0) =>
    prefersReduced
      ? {}
      : {
          initial: { opacity: 0, y: 12 },
          animate: { opacity: 1, y: 0 },
          transition: { duration: 0.35, delay, ease: [0.22, 1, 0.36, 1] as const },
        };

  return (
    <div className="space-y-5 print:space-y-4">
      {/* ==================== 1. COMPACT TELEMETRY HEADER WITH QM LOGO ==================== */}
      <motion.section
        {...cardMotion(0)}
        className="rounded-[22px] bg-[var(--surface)] border border-[var(--line)] p-4 sm:p-5 shadow-xs relative overflow-hidden"
      >
        {/* Subtle corporate cyan top hairline */}
        <div className="absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r from-[#009fe3] via-[#10b981] to-[#009fe3]/40" />

        <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4">
          <div className="flex items-start sm:items-center gap-3.5">
            <div className="relative h-11 w-28 shrink-0 bg-white rounded-xl px-2 py-1 border border-[var(--line)] shadow-2xs">
              <Image
                src="/logo-qm.png"
                alt="Quality Maule SpA"
                fill
                sizes="112px"
                className="object-contain p-1"
              />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 text-[10px] font-black uppercase tracking-widest px-2.5 py-0.5 rounded-full bg-[#009fe3]/10 text-[#009fe3] dark:text-[#38bdf8]">
                  <Activity className="w-3 h-3" />
                  <span>Telemetría de Lubricantes · QM SpA</span>
                </span>
                <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-500/12 text-emerald-700 dark:text-emerald-400">
                  <Calendar className="w-3 h-3" />
                  <span>{activePeriodText}</span>
                </span>
                {publishedDateFormatted && (
                  <span className="inline-flex items-center gap-1 text-[10px] font-semibold px-2.5 py-0.5 rounded-full bg-[var(--surface-2)] text-[var(--text-2)] border border-[var(--line)]">
                    <span>
                      {canUploadData ? "Publicado" : "Solo lectura · Actualizado"}: {publishedDateFormatted}
                    </span>
                  </span>
                )}
              </div>
              <h1 className="text-lg sm:text-2xl font-black text-[var(--text)] tracking-tight mt-1">
                Reporte de Consumo de Aceite y Control de Barriles
              </h1>
            </div>
          </div>

          {/* Primary Compact Actions */}
          <div className="flex flex-wrap items-center gap-2 print:hidden">
            {canUploadData && (
              <>
                <input
                  ref={fileInputRef}
                  type="file"
                  multiple
                  accept=".csv,text/csv"
                  className="hidden"
                  onChange={(e) => {
                    handleFiles(e.target.files);
                    e.target.value = "";
                  }}
                />
                <button
                  type="button"
                  disabled={isPublishing}
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex items-center gap-1.5 h-9 px-4 rounded-full text-xs font-bold text-white bg-[#009fe3] hover:bg-[#0088c6] shadow-sm shadow-[#009fe3]/25 transition-all disabled:opacity-50 cursor-pointer"
                >
                  <Upload className="w-3.5 h-3.5" />
                  <span>{isPublishing ? "Publicando..." : "Actualizar CSVs"}</span>
                </button>
              </>
            )}
            <button
              type="button"
              onClick={() => exportOilReportToExcel(report, scope === "since_restock" ? "since_restock" : "full_period", processedOrders)}
              className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-full text-xs font-bold text-[var(--text)] bg-[var(--surface-2)] border border-[var(--line)] hover:border-[#009fe3] transition-all cursor-pointer"
            >
              <Download className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
              <span>Excel</span>
            </button>
            <button
              type="button"
              onClick={() => exportOilOrdersToCsv(processedOrders)}
              className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-full text-xs font-bold text-[var(--text)] bg-[var(--surface-2)] border border-[var(--line)] hover:border-[#009fe3] transition-all cursor-pointer"
            >
              <FileDown className="w-3.5 h-3.5 text-[#009fe3]" />
              <span>CSV</span>
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 h-9 px-3 rounded-full text-xs font-bold text-[var(--text-2)] bg-[var(--surface-2)] border border-[var(--line)] hover:text-[#009fe3] transition-all cursor-pointer"
              title="Imprimir o guardar como PDF"
            >
              <Printer className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">PDF</span>
            </button>
            {canUploadData && (
              <button
                type="button"
                onClick={handleClearPublished}
                className="inline-flex items-center justify-center w-9 h-9 rounded-full text-[var(--text-2)] hover:text-red-500 bg-[var(--surface-2)] border border-[var(--line)] transition-all cursor-pointer"
                title="Eliminar reporte publicado"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Sleek Inline Dropzone Strip (STRICTLY SUPER ADMIN ONLY) */}
        {canUploadData && (
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={(e) => {
              e.preventDefault();
              setIsDragging(false);
              handleFiles(e.dataTransfer.files);
            }}
            onClick={() => fileInputRef.current?.click()}
            className={`mt-4 rounded-[14px] border border-dashed px-3.5 py-2.5 transition-all cursor-pointer flex flex-col md:flex-row md:items-center justify-between gap-2.5 print:hidden ${
              isDragging
                ? "border-[#009fe3] bg-[#009fe3]/10"
                : "border-[var(--line-strong)] bg-[var(--surface-2)] hover:border-[#009fe3]"
            }`}
          >
            <div className="flex items-center gap-2.5">
              <FileSpreadsheet className="w-4 h-4 text-[#009fe3] shrink-0" />
              <p className="text-xs text-[var(--text-2)]">
                <strong className="text-[var(--text)]">Super Admin: arrastra los 3 CSV de Gestión Taller</strong>{" "}
                para actualizar y publicar automáticamente los datos que visualiza Gerencia.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-1.5">
              {[
                { key: "productos", label: "productos.csv", file: report.loadedFiles.productos },
                { key: "movimientos", label: "movimientos.csv", file: report.loadedFiles.movimientos },
                { key: "gastos", label: "gastos.csv", file: report.loadedFiles.gastos },
              ].map((slot) => (
                <span
                  key={slot.key}
                  className={`inline-flex items-center gap-1 text-[10.5px] font-bold px-2.5 py-0.5 rounded-full border ${
                    slot.file
                      ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-500/25"
                      : "bg-[var(--surface)] text-[var(--text-3)] border-[var(--line)]"
                  }`}
                >
                  {slot.file ? (
                    <CheckCircle2 className="w-3 h-3 text-emerald-500" />
                  ) : (
                    <span className="w-1.5 h-1.5 rounded-full bg-slate-300 dark:bg-slate-600" />
                  )}
                  <span>{slot.file || slot.label}</span>
                </span>
              ))}
            </div>
          </div>
        )}

        <AnimatePresence>
          {uploadNotice && (
            <motion.p
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="mt-2.5 text-xs font-semibold text-emerald-700 dark:text-emerald-400 flex items-center gap-1.5"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>{uploadNotice}</span>
            </motion.p>
          )}
          {uploadError && (
            <motion.p
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="mt-2.5 text-xs font-semibold text-red-600 dark:text-red-400 flex items-center gap-1.5"
            >
              <AlertTriangle className="w-3.5 h-3.5" />
              <span>{uploadError}</span>
            </motion.p>
          )}
        </AnimatePresence>
      </motion.section>

      {/* ==================== 2. CENTRALIZED GLOBAL FILTER BAR (URL-SYNCED) ==================== */}
      <motion.section
        {...cardMotion(0.04)}
        className="rounded-[20px] bg-[var(--surface)] border border-[var(--line)] p-3.5 sm:p-4 shadow-xs space-y-3 print:hidden"
      >
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          {/* Scope & Granularity pills */}
          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex p-1 rounded-full bg-[var(--surface-2)] border border-[var(--line)]">
              {[
                { id: "since_restock" as const, label: "Desde última carga" },
                { id: "full_period" as const, label: "Período completo" },
                { id: "custom" as const, label: "Fechas" },
              ].map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => {
                    setScope(opt.id);
                    if (opt.id === "custom" && !dateFrom) {
                      setDateFrom(report.dateRange.fromIso);
                      setDateTo(report.dateRange.toIso);
                    }
                    setOrderPage(1);
                  }}
                  className={`px-3 py-1 rounded-full text-[11.5px] font-bold transition-all cursor-pointer ${
                    scope === opt.id
                      ? "bg-[#009fe3] text-white shadow-xs"
                      : "text-[var(--text-2)] hover:text-[var(--text)]"
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            <div className="inline-flex p-1 rounded-full bg-[var(--surface-2)] border border-[var(--line)]">
              {(
                [
                  { id: "daily", label: "Diario" },
                  { id: "weekly", label: "Semanal" },
                  { id: "monthly", label: "Mensual" },
                  { id: "yearly", label: "Anual" },
                ] as const
              ).map((g) => (
                <button
                  key={g.id}
                  type="button"
                  onClick={() => setGranularity(g.id)}
                  className={`px-2.5 py-1 rounded-full text-[11px] font-bold transition-all cursor-pointer ${
                    granularity === g.id
                      ? "bg-[#2d3139] text-white dark:bg-[#009fe3]"
                      : "text-[var(--text-2)] hover:text-[var(--text)]"
                  }`}
                >
                  {g.label}
                </button>
              ))}
            </div>
          </div>

          {/* Quick selectors & expand button */}
          <div className="flex flex-wrap items-center gap-2">
            <select
              value={selectedOilCode}
              onChange={(e) => {
                setSelectedOilCode(e.target.value);
                setOrderPage(1);
              }}
              aria-label="Filtrar por tipo de aceite"
              className="h-8 px-3 rounded-full bg-[var(--surface-2)] border border-[var(--line)] text-xs font-semibold text-[var(--text)] focus:outline-none focus:border-[#009fe3] max-w-[210px]"
            >
              <option value="ALL">Todos los aceites ({report.oils.length})</option>
              {report.oils.map((o) => (
                <option key={o.code} value={o.code}>
                  {o.code} · {o.cleanName}
                </option>
              ))}
            </select>

            <select
              value={selectedViscosity}
              onChange={(e) => {
                setSelectedViscosity(e.target.value);
                setOrderPage(1);
              }}
              aria-label="Filtrar por viscosidad"
              className="h-8 px-3 rounded-full bg-[var(--surface-2)] border border-[var(--line)] text-xs font-semibold text-[var(--text)] focus:outline-none focus:border-[#009fe3]"
            >
              <option value="ALL">Viscosidad: Todas</option>
              {filterOptions.viscosities.map((v) => (
                <option key={v} value={v}>
                  {v}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={() => setShowMoreFilters((v) => !v)}
              className={`inline-flex items-center gap-1.5 h-8 px-3 rounded-full text-xs font-bold border transition-all cursor-pointer ${
                showMoreFilters
                  ? "bg-[#009fe3]/10 text-[#009fe3] border-[#009fe3]/40"
                  : "bg-[var(--surface-2)] text-[var(--text-2)] border-[var(--line)] hover:border-[#009fe3]"
              }`}
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span>Más filtros</span>
            </button>
          </div>
        </div>

        {/* Custom Date Range or Expanded Filters */}
        <AnimatePresence>
          {(scope === "custom" || showMoreFilters) && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.2 }}
              className="overflow-hidden"
            >
              <div className="pt-3 border-t border-[var(--line)] flex flex-wrap items-center gap-2.5">
                {scope === "custom" && (
                  <div className="flex items-center gap-2">
                    <label className="text-[11px] font-bold text-[var(--text-2)]">Desde</label>
                    <input
                      type="date"
                      value={dateFrom}
                      onChange={(e) => {
                        setDateFrom(e.target.value);
                        setOrderPage(1);
                      }}
                      className="h-8 px-2.5 rounded-lg bg-[var(--surface-2)] border border-[var(--line)] text-xs text-[var(--text)] focus:outline-none focus:border-[#009fe3]"
                    />
                    <label className="text-[11px] font-bold text-[var(--text-2)]">Hasta</label>
                    <input
                      type="date"
                      value={dateTo}
                      onChange={(e) => {
                        setDateTo(e.target.value);
                        setOrderPage(1);
                      }}
                      className="h-8 px-2.5 rounded-lg bg-[var(--surface-2)] border border-[var(--line)] text-xs text-[var(--text)] focus:outline-none focus:border-[#009fe3]"
                    />
                  </div>
                )}

                <select
                  value={selectedOilBrand}
                  onChange={(e) => {
                    setSelectedOilBrand(e.target.value);
                    setOrderPage(1);
                  }}
                  className="h-8 px-3 rounded-full bg-[var(--surface-2)] border border-[var(--line)] text-xs font-semibold text-[var(--text)] focus:outline-none focus:border-[#009fe3]"
                >
                  <option value="ALL">Marca aceite: Todas</option>
                  {filterOptions.oilBrands.map((b) => (
                    <option key={b} value={b}>
                      {b}
                    </option>
                  ))}
                </select>

                <select
                  value={selectedVehicleBrand}
                  onChange={(e) => {
                    setSelectedVehicleBrand(e.target.value);
                    setOrderPage(1);
                  }}
                  className="h-8 px-3 rounded-full bg-[var(--surface-2)] border border-[var(--line)] text-xs font-semibold text-[var(--text)] focus:outline-none focus:border-[#009fe3]"
                >
                  <option value="ALL">Marca vehículo: Todas</option>
                  {filterOptions.vehicleBrands.map((b) => (
                    <option key={b} value={b}>
                      {b}
                    </option>
                  ))}
                </select>

                <select
                  value={selectedClient}
                  onChange={(e) => {
                    setSelectedClient(e.target.value);
                    setOrderPage(1);
                  }}
                  className="h-8 px-3 rounded-full bg-[var(--surface-2)] border border-[var(--line)] text-xs font-semibold text-[var(--text)] focus:outline-none focus:border-[#009fe3] max-w-[220px]"
                >
                  <option value="ALL">Cliente: Todos</option>
                  {filterOptions.clients.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>

                <label className="inline-flex items-center gap-1.5 h-8 px-3 rounded-full bg-[var(--surface-2)] border border-[var(--line)] text-xs font-semibold text-[var(--text-2)] cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={comparePrevious}
                    onChange={(e) => setComparePrevious(e.target.checked)}
                    className="accent-[#009fe3]"
                  />
                  <span>Comparar período anterior</span>
                </label>

                <label className="inline-flex items-center gap-1.5 h-8 px-3 rounded-full bg-[var(--surface-2)] border border-[var(--line)] text-xs font-semibold text-[var(--text-2)] cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={includeManual}
                    onChange={(e) => {
                      setIncludeManual(e.target.checked);
                      setOrderPage(1);
                    }}
                    className="accent-[#009fe3]"
                  />
                  <span>Incluir manuales (Cod = 0)</span>
                </label>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Active Filter Chips */}
        {activeFilterChips.length > 0 && (
          <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-[var(--line)]">
            <span className="text-[10.5px] font-bold uppercase tracking-wider text-[var(--text-3)] mr-1">
              Activos:
            </span>
            {activeFilterChips.map((chip) => (
              <button
                key={chip.key}
                type="button"
                onClick={chip.clear}
                className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-[#009fe3]/10 text-[#009fe3] dark:text-[#38bdf8] border border-[#009fe3]/25 hover:bg-[#009fe3]/20 transition-colors cursor-pointer"
              >
                <span>{chip.label}</span>
                <X className="w-3 h-3" />
              </button>
            ))}
            <button
              type="button"
              onClick={resetAllFilters}
              className="text-[11px] font-bold text-[var(--text-2)] hover:text-[#009fe3] ml-auto cursor-pointer"
            >
              Restablecer todos
            </button>
          </div>
        )}
      </motion.section>

      {/* ==================== 3. BENTO KPI CARDS (ANIMATED NUMBERS + SPARKLINES) ==================== */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {/* KPI 1: Total Liters Consumed */}
        <motion.div
          {...cardMotion(0.06)}
          className="rounded-[20px] bg-[var(--surface)] border border-[var(--line)] p-5 shadow-xs hover:border-[#10b981]/50 transition-colors flex flex-col justify-between"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-2)]">
              Litros Totales Consumidos
            </span>
            <div className="w-8 h-8 rounded-xl bg-emerald-500/12 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
              <Droplets className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-end justify-between gap-2 mt-2">
            <div>
              <p className="text-3xl font-black text-[var(--text)] tracking-tight">
                <AnimatedNumber value={periodComparison.currentLiters} decimals={1} />{" "}
                <span className="text-base font-bold text-emerald-600 dark:text-emerald-400">L</span>
              </p>
              <div className="mt-1.5">
                <DeltaBadge
                  delta={periodComparison.litersDeltaPct}
                  label={periodComparison.comparisonLabel}
                />
              </div>
            </div>
            <MiniSparkline data={sparklines.liters} stroke="#10b981" />
          </div>
          <p className="text-[11px] text-[var(--text-2)] mt-3 pt-2.5 border-t border-[var(--line)]">
            Refleja el volumen exacto salido del taller con decimales reconstruidos y sin devoluciones de OT.
          </p>
        </motion.div>

        {/* KPI 2: Total Oil Cost & Margin */}
        <motion.div
          {...cardMotion(0.1)}
          className="rounded-[20px] bg-[var(--surface)] border border-[var(--line)] p-5 shadow-xs hover:border-[#009fe3]/50 transition-colors flex flex-col justify-between"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-2)]">
              Costo Total del Aceite
            </span>
            <div className="w-8 h-8 rounded-xl bg-[#009fe3]/12 text-[#009fe3] dark:text-[#38bdf8] flex items-center justify-center">
              <DollarSign className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-end justify-between gap-2 mt-2">
            <div>
              <p className="text-3xl font-black text-[var(--text)] tracking-tight">
                <AnimatedNumber value={periodComparison.currentCost} format="clp" decimals={0} />
              </p>
              <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                <DeltaBadge
                  delta={periodComparison.costDeltaPct}
                  label={periodComparison.comparisonLabel}
                />
                <span className="text-[11px] font-semibold text-[var(--text-2)]">
                  Venta {fmtCLP(periodComparison.currentSale)}
                </span>
              </div>
            </div>
            <MiniSparkline data={sparklines.cost} stroke="#009fe3" />
          </div>
          <p className="text-[11px] text-[var(--text-2)] mt-3 pt-2.5 border-t border-[var(--line)]">
            Refleja el costo real de reposición del lubricante consumido frente a su facturación neta.
          </p>
        </motion.div>

        {/* KPI 3: Average per Oil Change */}
        <motion.div
          {...cardMotion(0.14)}
          className="rounded-[20px] bg-[var(--surface)] border border-[var(--line)] p-5 shadow-xs hover:border-[#10b981]/50 transition-colors flex flex-col justify-between"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-2)]">
              Consumo Promedio / Servicio
            </span>
            <div className="w-8 h-8 rounded-xl bg-emerald-500/12 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
              <Gauge className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-end justify-between gap-2 mt-2">
            <div>
              <p className="text-3xl font-black text-[var(--text)] tracking-tight">
                <AnimatedNumber value={periodComparison.currentAvgPerChange} decimals={2} />{" "}
                <span className="text-sm font-bold text-[var(--text-2)]">L / OT</span>
              </p>
              <div className="mt-1.5">
                <DeltaBadge
                  delta={periodComparison.avgDeltaPct}
                  label={periodComparison.comparisonLabel}
                />
              </div>
            </div>
            <MiniSparkline data={sparklines.avg} stroke="#059669" />
          </div>
          <p className="text-[11px] text-[var(--text-2)] mt-3 pt-2.5 border-t border-[var(--line)]">
            Refleja la carga promedio de litros por servicio (utilitario vs camioneta/diésel de 7 L).
          </p>
        </motion.div>

        {/* KPI 4: Vehicles Serviced & Oil Changes */}
        <motion.div
          {...cardMotion(0.18)}
          className="rounded-[20px] bg-[var(--surface)] border border-[var(--line)] p-5 shadow-xs hover:border-[#009fe3]/50 transition-colors flex flex-col justify-between"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-2)]">
              Vehículos y Cambios Realizados
            </span>
            <div className="w-8 h-8 rounded-xl bg-[#2d3139]/10 dark:bg-white/10 text-[#2d3139] dark:text-white flex items-center justify-center">
              <Car className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-end justify-between gap-2 mt-2">
            <div>
              <p className="text-3xl font-black text-[var(--text)] tracking-tight">
                <AnimatedNumber value={periodComparison.currentVehicles} decimals={0} />{" "}
                <span className="text-sm font-bold text-[var(--text-2)]">
                  vehículos · <AnimatedNumber value={periodComparison.currentOts} decimals={0} /> OTs
                </span>
              </p>
              <div className="mt-1.5">
                <DeltaBadge
                  delta={periodComparison.otsDeltaPct}
                  label={periodComparison.comparisonLabel}
                />
              </div>
            </div>
            <MiniSparkline data={sparklines.ots} stroke="#2d3139" />
          </div>
          <p className="text-[11px] text-[var(--text-2)] mt-3 pt-2.5 border-t border-[var(--line)]">
            Refleja patentes únicas atendidas y total de cambios de aceite ejecutados en la ventana.
          </p>
        </motion.div>

        {/* KPI 5: Most Used Oil Type */}
        <motion.div
          {...cardMotion(0.22)}
          className="rounded-[20px] bg-[var(--surface)] border border-[var(--line)] p-5 shadow-xs hover:border-[#10b981]/50 transition-colors flex flex-col justify-between"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-2)]">
              Aceite Más Utilizado
            </span>
            <div className="w-8 h-8 rounded-xl bg-emerald-500/12 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
              <Wrench className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2">
            <p className="text-xl font-black text-[var(--text)] tracking-tight truncate" title={topOilAndInventory.topOil?.name}>
              {topOilAndInventory.topOil ? topOilAndInventory.topOil.viscosity : "—"}
              {topOilAndInventory.topOil && (
                <span className="ml-2 text-sm font-black text-emerald-600 dark:text-emerald-400">
                  <AnimatedNumber value={topOilAndInventory.topSharePct} format="percent" decimals={1} />
                </span>
              )}
            </p>
            <p className="text-xs font-semibold text-[var(--text-2)] truncate mt-0.5">
              {topOilAndInventory.topOil
                ? `${topOilAndInventory.topOil.name} (${fmtNum(topOilAndInventory.topOil.liters, 1)} L)`
                : "Sin registros en filtro"}
            </p>
          </div>
          <p className="text-[11px] text-[var(--text-2)] mt-3 pt-2.5 border-t border-[var(--line)]">
            Refleja la viscosidad y código con mayor salida para priorizar compras de volumen.
          </p>
        </motion.div>

        {/* KPI 6: Inventory Availability */}
        <motion.div
          {...cardMotion(0.26)}
          className="rounded-[20px] bg-[var(--surface)] border border-[var(--line)] p-5 shadow-xs hover:border-[#009fe3]/50 transition-colors flex flex-col justify-between"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-2)]">
              Disponibilidad de Inventario
            </span>
            <div className="w-8 h-8 rounded-xl bg-[#009fe3]/12 text-[#009fe3] dark:text-[#38bdf8] flex items-center justify-center">
              <Layers className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2">
            <p className="text-3xl font-black text-[var(--text)] tracking-tight">
              <AnimatedNumber value={topOilAndInventory.positiveStockTotal} decimals={1} />{" "}
              <span className="text-base font-bold text-[#009fe3]">L</span>
            </p>
            <div className="mt-1 flex flex-wrap items-center gap-2 text-[11px]">
              {topOilAndInventory.totalLeakage > 0 ? (
                <span className="font-bold text-red-600 dark:text-red-400">
                  Físico est.: {fmtNum(topOilAndInventory.adjustedStockTotal, 1)} L (−{topOilAndInventory.totalLeakage} L fugas)
                </span>
              ) : (
                <span className="font-semibold text-emerald-700 dark:text-emerald-400">
                  Sin fugas de rebaje detectadas
                </span>
              )}
              {topOilAndInventory.negativeCount > 0 && (
                <span className="text-[var(--text-2)]">
                  · {topOilAndInventory.negativeCount} en negativo
                </span>
              )}
            </div>
          </div>
          <p className="text-[11px] text-[var(--text-2)] mt-3 pt-2.5 border-t border-[var(--line)]">
            Refleja el stock positivo registrado en bodega y su ajuste operativo frente a salidas sin rebaje.
          </p>
        </motion.div>
      </section>

      {/* ==================== 4. BENTO HERO: CONSUMPTION EVOLUTION (GREEN) + DONUT ==================== */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Main Consumption Evolution Chart (8 cols) */}
        <motion.div
          {...cardMotion(0.1)}
          className="lg:col-span-8 rounded-[22px] bg-[var(--surface)] border border-[var(--line)] p-5 sm:p-6 shadow-xs flex flex-col justify-between"
        >
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2 mb-4">
            <div>
              <h2 className="text-base font-extrabold text-[var(--text)] flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                <span>Evolución del Consumo de Aceite ({granularity === "daily" ? "Diario" : granularity === "weekly" ? "Semanal" : granularity === "yearly" ? "Anual" : "Mensual"})</span>
              </h2>
              <CardCaption text="Qué refleja: litros reales salidos del taller en el tiempo (área verde) frente al período anterior equivalente (línea discontinua). Sirve para detectar meses pico y anticipar compras; una baja porcentual indica menor flujo de mantenciones, no una falla." />
            </div>

            {scope !== "full_period" && (
              <button
                type="button"
                onClick={() => setComparePrevious((v) => !v)}
                className={`self-start shrink-0 px-3 py-1 rounded-full text-[11px] font-bold border transition-colors cursor-pointer print:hidden ${
                  comparePrevious
                    ? "bg-[#009fe3]/10 text-[#009fe3] dark:text-[#38bdf8] border-[#009fe3]/30"
                    : "bg-[var(--surface-2)] text-[var(--text-2)] border-[var(--line)]"
                }`}
              >
                {comparePrevious ? "Comparativa: ON" : "Comparativa: OFF"}
              </button>
            )}
          </div>

          <div className="h-[290px] w-full">
            {evolutionData.length === 0 ? (
              <div className="h-full flex items-center justify-center text-xs text-[var(--text-2)]">
                Sin registros de consumo para la combinación de filtros activa.
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart data={evolutionData} margin={{ top: 10, right: 12, left: -12, bottom: 0 }}>
                  <defs>
                    <linearGradient id="qmGreenConsumptionFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10b981" stopOpacity={0.34} />
                      <stop offset="65%" stopColor="#10b981" stopOpacity={0.08} />
                      <stop offset="95%" stopColor="#10b981" stopOpacity={0.0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#94a3b8" strokeOpacity={0.2} vertical={false} />
                  <XAxis
                    dataKey="label"
                    tick={{ fontSize: 11, fill: "#64748b" }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    tick={{ fontSize: 11, fill: "#64748b" }}
                    axisLine={false}
                    tickLine={false}
                    unit="L"
                  />
                  <Tooltip
                    contentStyle={{
                      borderRadius: "14px",
                      border: "1px solid var(--line)",
                      backgroundColor: "var(--surface)",
                      color: "var(--text)",
                      fontSize: "12px",
                      boxShadow: "var(--shadow-popover)",
                    }}
                    formatter={(val, name) => {
                      const n = Number(val) || 0;
                      if (name === "Período anterior") return [`${fmtNum(n, 1)} L`, name];
                      return [`${fmtNum(n, 1)} L`, name];
                    }}
                    labelFormatter={(lbl, payload) => {
                      const p = payload?.[0]?.payload;
                      return p ? `${lbl} · ${p.ots} OTs · ${p.vehicles} vehículos` : String(lbl);
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="liters"
                    name="Consumo actual"
                    stroke="#10b981"
                    strokeWidth={2.75}
                    fill="url(#qmGreenConsumptionFill)"
                    dot={{ r: 3.5, fill: "#10b981", stroke: "#ffffff", strokeWidth: 1.5 }}
                    activeDot={{ r: 5.5, fill: "#059669", stroke: "#ffffff", strokeWidth: 2 }}
                    animationDuration={prefersReduced ? 0 : 650}
                  />
                  {comparePrevious && scope !== "full_period" && (
                    <Line
                      type="monotone"
                      dataKey="prevLiters"
                      name="Período anterior"
                      stroke="#64748b"
                      strokeWidth={2}
                      strokeDasharray="5 5"
                      dot={false}
                      connectNulls
                      animationDuration={prefersReduced ? 0 : 650}
                    />
                  )}
                </ComposedChart>
              </ResponsiveContainer>
            )}
          </div>
        </motion.div>

        {/* Interactive Segmented Donut with Center Total (4 cols) */}
        <motion.div
          {...cardMotion(0.14)}
          className="lg:col-span-4 rounded-[22px] bg-[var(--surface)] border border-[var(--line)] p-5 sm:p-6 shadow-xs flex flex-col justify-between"
        >
          <div>
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-base font-extrabold text-[var(--text)]">
                Distribución del Consumo
              </h2>
            </div>
            <CardCaption text="Qué refleja: cómo se reparte el consumo o costo total por aceite, viscosidad o marca. Sirve para ver dónde concentrar presupuesto; haz clic en cualquier porción para filtrar el resto del reporte." />

            <div className="flex flex-wrap gap-1 mt-3 print:hidden">
              {(
                [
                  { id: "oil", label: "Aceite" },
                  { id: "viscosity", label: "Viscosidad" },
                  { id: "brand", label: "Marca" },
                  { id: "cost", label: "Costo" },
                ] as const
              ).map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setDonutMode(m.id)}
                  className={`px-2.5 py-1 rounded-full text-[11px] font-bold transition-colors cursor-pointer ${
                    donutMode === m.id
                      ? "bg-[#009fe3] text-white"
                      : "bg-[var(--surface-2)] text-[var(--text-2)] hover:text-[var(--text)]"
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>
          </div>

          {/* Donut with centered live AnimatedNumber total */}
          <div className="relative h-[205px] w-full my-1">
            {donutData.list.length === 0 ? (
              <div className="h-full flex items-center justify-center text-xs text-[var(--text-2)]">
                Sin distribución disponible.
              </div>
            ) : (
              <>
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={donutData.list}
                      dataKey="value"
                      nameKey="shortLabel"
                      cx="50%"
                      cy="50%"
                      innerRadius={62}
                      outerRadius={88}
                      paddingAngle={3}
                      onClick={(_entry, index) => {
                        const item = donutData.list[index];
                        if (item) handleDonutClick(item.filterValue);
                      }}
                      animationDuration={prefersReduced ? 0 : 600}
                      className="cursor-pointer"
                    >
                      {donutData.list.map((entry, idx) => {
                        const isHighlighted =
                          (donutMode === "viscosity" && selectedViscosity === entry.filterValue) ||
                          (donutMode === "brand" && selectedOilBrand === entry.filterValue) ||
                          ((donutMode === "oil" || donutMode === "cost") && selectedOilCode === entry.filterValue);
                        return (
                          <Cell
                            key={entry.key}
                            fill={DONUT_COLORS[idx % DONUT_COLORS.length]}
                            stroke={isHighlighted ? "#009fe3" : "transparent"}
                            strokeWidth={isHighlighted ? 3 : 0}
                          />
                        );
                      })}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        borderRadius: "12px",
                        border: "1px solid var(--line)",
                        backgroundColor: "var(--surface)",
                        color: "var(--text)",
                        fontSize: "12px",
                      }}
                      formatter={(val) => [
                        donutMode === "cost"
                          ? fmtCLP(Number(val) || 0)
                          : `${fmtNum(Number(val) || 0, 1)} L`,
                        donutMode === "cost" ? "Costo" : "Consumo",
                      ]}
                    />
                  </PieChart>
                </ResponsiveContainer>

                {/* Center readout */}
                <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center px-4">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[var(--text-3)]">
                    {donutMode === "cost" ? "Costo total" : "Total"}
                  </span>
                  <span className="text-lg font-black text-[var(--text)] leading-tight">
                    {donutMode === "cost" ? (
                      <AnimatedNumber value={donutData.total} format="clp" decimals={0} />
                    ) : (
                      <>
                        <AnimatedNumber value={donutData.total} decimals={1} /> L
                      </>
                    )}
                  </span>
                </div>
              </>
            )}
          </div>

          {/* Clickable Interactive Legend */}
          <div className="space-y-1 pt-2 border-t border-[var(--line)] max-h-[92px] overflow-y-auto pr-1">
            {donutData.list.slice(0, 6).map((item, idx) => {
              const pct = donutData.total > 0 ? Math.round((item.value / donutData.total) * 1000) / 10 : 0;
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => handleDonutClick(item.filterValue)}
                  className="w-full flex items-center justify-between gap-2 text-[11px] px-1.5 py-0.5 rounded-lg hover:bg-[var(--surface-2)] transition-colors cursor-pointer text-left"
                >
                  <span className="flex items-center gap-1.5 min-w-0">
                    <span
                      className="w-2.5 h-2.5 rounded-full shrink-0"
                      style={{ backgroundColor: DONUT_COLORS[idx % DONUT_COLORS.length] }}
                    />
                    <span className="truncate text-[var(--text-2)]" title={item.label}>
                      {item.shortLabel}
                    </span>
                  </span>
                  <span className="font-bold text-[var(--text)] tabular-nums shrink-0">
                    {fmtNum(pct, 1)}%
                  </span>
                </button>
              );
            })}
          </div>
        </motion.div>
      </section>

      {/* ==================== 5. ANIMATED LIQUID OIL GAUGES (BARRELS & ACTIVE DEPOSITS) ==================== */}
      <motion.section
        {...cardMotion(0.16)}
        className="rounded-[22px] bg-[var(--surface)] border border-[var(--line)] p-5 sm:p-6 shadow-xs"
      >
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-4">
          <div>
            <h2 className="text-base font-extrabold text-[var(--text)] flex items-center gap-2">
              <Droplets className="w-4 h-4 text-[#009fe3]" />
              <span>Depósitos y Barriles de Aceite (Nivel en Vivo)</span>
            </h2>
            <CardCaption text="Qué refleja: litros restantes desde la última factura de compra de cada depósito (porcentaje solo en barriles con capacidad conocida, ej. 208 L). Sirve para saber cuándo pedir reposición; en rojo indica nivel crítico o stock negativo." />
          </div>
          <span className="text-[11px] font-semibold text-[var(--text-2)]">
            {filteredOils.length} aceites activos con movimiento
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filteredOils.map((oil, idx) => {
            // Honest real capacity ONLY if it is a 208L barrel or had a real invoice restock quantity
            const realCap = oil.isBarrel208
              ? oil.lastRestockQty > 0
                ? oil.lastRestockQty
                : 208
              : oil.hasRestockInPeriod && oil.lastRestockQty > 0
              ? oil.lastRestockQty
              : null;

            return (
              <LiquidOilGauge
                key={oil.code}
                label={oil.cleanName}
                code={oil.code}
                remainingLiters={oil.stockActual}
                capacityLiters={realCap}
                consumedSinceRestock={
                  scope === "since_restock"
                    ? oil.kardexNetSinceRestock || oil.otsExactQtySinceRestock
                    : oil.otsExactQtyFull || oil.kardexNetFull
                }
                lastRestockDate={oil.lastRestockDate}
                lastRestockInvoice={oil.lastRestockInvoice}
                dailyRate={oil.dailyRateSinceRestock}
                estimatedDaysLeft={oil.estimatedDaysLeft}
                leakageLiters={oil.fugasLitrosNoRebajados}
                tone={idx === 0 ? "emerald" : "cyan"}
                isSelected={selectedOilCode === oil.code}
                onSelect={() => {
                  setSelectedOilCode((prev) => (prev === oil.code ? "ALL" : oil.code));
                  setOrderPage(1);
                }}
              />
            );
          })}
        </div>
      </motion.section>

      {/* ==================== 6. BENTO RANKINGS & TEMPORAL COMPARISONS ==================== */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Horizontal Ranking by Vehicle Brand (6 cols, clickable cross-filter) */}
        <motion.div
          {...cardMotion(0.18)}
          className="lg:col-span-6 rounded-[22px] bg-[var(--surface)] border border-[var(--line)] p-5 sm:p-6 shadow-xs"
        >
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2 mb-4">
            <div>
              <h2 className="text-base font-extrabold text-[var(--text)]">
                Ranking de Consumo por Marca de Vehículo
              </h2>
              <CardCaption text="Qué refleja: marcas de vehículos que más aceite consumen en QM. Sirve para identificar la flota principal del taller y ajustar stock de filtros/aceites asociados; haz clic en una barra para filtrar." />
            </div>

            <div className="inline-flex p-0.5 rounded-full bg-[var(--surface-2)] border border-[var(--line)] self-start shrink-0 print:hidden">
              {(
                [
                  { id: "liters", label: "Litros" },
                  { id: "sale", label: "Venta" },
                  { id: "ots", label: "OTs" },
                ] as const
              ).map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setRankingMetric(m.id)}
                  className={`px-2.5 py-1 rounded-full text-[11px] font-bold transition-colors cursor-pointer ${
                    rankingMetric === m.id
                      ? "bg-emerald-600 text-white"
                      : "text-[var(--text-2)] hover:text-[var(--text)]"
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>
          </div>

          <div className="h-[275px] w-full">
            {vehicleRanking.length === 0 ? (
              <div className="h-full flex items-center justify-center text-xs text-[var(--text-2)]">
                Sin datos de vehículos para el filtro activo.
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={vehicleRanking}
                  layout="vertical"
                  margin={{ top: 4, right: 48, left: 6, bottom: 4 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#94a3b8" strokeOpacity={0.2} horizontal={false} />
                  <XAxis type="number" hide />
                  <YAxis
                    type="category"
                    dataKey="brand"
                    width={96}
                    tick={{ fontSize: 11, fill: "#64748b", fontWeight: 700 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    cursor={{ fill: "rgba(0, 159, 227, 0.06)" }}
                    contentStyle={{
                      borderRadius: "12px",
                      border: "1px solid var(--line)",
                      backgroundColor: "var(--surface)",
                      color: "var(--text)",
                      fontSize: "12px",
                    }}
                    formatter={(_val, _name, props) => {
                      const p = props.payload;
                      return [
                        `${fmtNum(p.liters, 1)} L · ${p.ots} OTs · ${p.vehicles} veh. · ${fmtCLP(p.sale)}`,
                        p.brand,
                      ];
                    }}
                  />
                  <Bar
                    dataKey="displayVal"
                    radius={[0, 10, 10, 0]}
                    barSize={20}
                    animationDuration={prefersReduced ? 0 : 600}
                    className="cursor-pointer"
                    onClick={(_entry, index) => {
                      const item = vehicleRanking[index];
                      if (item?.brand) {
                        setSelectedVehicleBrand((prev) =>
                          prev === item.brand ? "ALL" : item.brand
                        );
                        setOrderPage(1);
                      }
                    }}
                  >
                    {vehicleRanking.map((row) => (
                      <Cell
                        key={row.brand}
                        fill={
                          selectedVehicleBrand === row.brand
                            ? "#009fe3"
                            : "#10b981"
                        }
                      />
                    ))}
                    <LabelList
                      dataKey="displayVal"
                      position="right"
                      style={{ fontSize: 11, fontWeight: 700, fill: "#64748b" }}
                      formatter={(v) => {
                        const n = Number(v) || 0;
                        if (rankingMetric === "liters") return `${fmtNum(n, 1)} L`;
                        if (rankingMetric === "sale") return `$${Math.round(n / 1000)}k`;
                        return `${n}`;
                      }}
                    />
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </motion.div>

        {/* Barrel Cycles Comparison & Cost vs Sale Price Evolution (6 cols) */}
        <motion.div
          {...cardMotion(0.22)}
          className="lg:col-span-6 rounded-[22px] bg-[var(--surface)] border border-[var(--line)] p-5 sm:p-6 shadow-xs"
        >
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2 mb-4">
            <div>
              <h2 className="text-base font-extrabold text-[var(--text)]">
                {comparisonPanelTab === "cycles"
                  ? "Comparativa por Ciclo de Barril (208 L)"
                  : `Costo vs Precio Venta (${pricingOil?.code || "Aceite"})`}
              </h2>
              <CardCaption
                text={
                  comparisonPanelTab === "cycles"
                    ? "Qué refleja: litros netos y días que rindió cada tambor de 208 L entre facturas (verde = barril actual). Superar 208 L indica uso de remanente del tambor previo; quedar muy por debajo sugiere revisar fugas sin rebaje."
                    : "Qué refleja: evolución mensual del costo de compra (celeste) frente al precio de venta por litro (verde). Si ambas curvas se acercan, el margen se está comprimiendo y conviene actualizar tarifa."
                }
              />
            </div>

            <div className="inline-flex p-0.5 rounded-full bg-[var(--surface-2)] border border-[var(--line)] self-start shrink-0 print:hidden">
              <button
                type="button"
                onClick={() => setComparisonPanelTab("cycles")}
                className={`px-2.5 py-1 rounded-full text-[11px] font-bold transition-colors cursor-pointer ${
                  comparisonPanelTab === "cycles"
                    ? "bg-[#009fe3] text-white"
                    : "text-[var(--text-2)] hover:text-[var(--text)]"
                }`}
              >
                Ciclos 208L
              </button>
              <button
                type="button"
                onClick={() => setComparisonPanelTab("pricing")}
                className={`px-2.5 py-1 rounded-full text-[11px] font-bold transition-colors cursor-pointer ${
                  comparisonPanelTab === "pricing"
                    ? "bg-[#009fe3] text-white"
                    : "text-[var(--text-2)] hover:text-[var(--text)]"
                }`}
              >
                Costo vs Venta
              </button>
            </div>
          </div>

          <div className="h-[275px] w-full">
            {comparisonPanelTab === "cycles" ? (
              visibleCycles.length === 0 ? (
                <div className="h-full flex items-center justify-center text-xs text-[var(--text-2)]">
                  Sin ciclos de barril 208L para el aceite seleccionado.
                </div>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={visibleCycles.map((c) => ({
                      label: `#${c.cycleNumber} (${c.startDate.slice(0, 5)})`,
                      consumed: c.consumedNet,
                      days: c.days,
                      rate: c.dailyRate,
                      invoice: c.invoice,
                      isCurrent: c.isCurrent,
                    }))}
                    margin={{ top: 14, right: 12, left: -12, bottom: 0 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="#94a3b8" strokeOpacity={0.2} vertical={false} />
                    <XAxis dataKey="label" tick={{ fontSize: 11, fill: "#64748b" }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fontSize: 11, fill: "#64748b" }} axisLine={false} tickLine={false} unit="L" domain={[0, 240]} />
                    <ReferenceLine
                      y={208}
                      stroke="#009fe3"
                      strokeDasharray="4 4"
                      label={{ value: "208 L", position: "insideTopRight", fill: "#009fe3", fontSize: 10, fontWeight: 800 }}
                    />
                    <Tooltip
                      contentStyle={{
                        borderRadius: "12px",
                        border: "1px solid var(--line)",
                        backgroundColor: "var(--surface)",
                        color: "var(--text)",
                        fontSize: "12px",
                      }}
                      formatter={(val, _n, props) => {
                        const p = props.payload;
                        return [
                          `${fmtNum(Number(val) || 0, 1)} L · ${p.days} días (${p.rate} L/día · Fac. ${p.invoice})`,
                          p.isCurrent ? "Barril Actual" : "Ciclo Anterior",
                        ];
                      }}
                    />
                    <Bar dataKey="consumed" radius={[9, 9, 0, 0]} maxBarSize={44} animationDuration={prefersReduced ? 0 : 600}>
                      {visibleCycles.map((c, idx) => (
                        <Cell key={idx} fill={c.isCurrent ? "#10b981" : "#2d3139"} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              )
            ) : pricingSeries.length === 0 ? (
              <div className="h-full flex items-center justify-center text-xs text-[var(--text-2)]">
                Sin historial suficiente de precios unitarios para este aceite.
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={pricingSeries} margin={{ top: 10, right: 12, left: 0, bottom: 0 }}>
                  <defs>
                    <linearGradient id="qmPricingSale" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10b981" stopOpacity={0.28} />
                      <stop offset="95%" stopColor="#10b981" stopOpacity={0.0} />
                    </linearGradient>
                    <linearGradient id="qmPricingCost" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#009fe3" stopOpacity={0.24} />
                      <stop offset="95%" stopColor="#009fe3" stopOpacity={0.0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#94a3b8" strokeOpacity={0.2} vertical={false} />
                  <XAxis dataKey="monthLabel" tick={{ fontSize: 11, fill: "#64748b" }} axisLine={false} tickLine={false} />
                  <YAxis
                    tick={{ fontSize: 11, fill: "#64748b" }}
                    axisLine={false}
                    tickLine={false}
                    tickFormatter={(v) => `$${(Number(v) / 1000).toFixed(0)}k`}
                  />
                  <Tooltip
                    contentStyle={{
                      borderRadius: "12px",
                      border: "1px solid var(--line)",
                      backgroundColor: "var(--surface)",
                      color: "var(--text)",
                      fontSize: "12px",
                    }}
                    formatter={(val, name) => [fmtCLP(Number(val) || 0), name]}
                  />
                  <Area
                    type="monotone"
                    dataKey="avgUnitSale"
                    name="Precio venta / L"
                    stroke="#10b981"
                    strokeWidth={2.5}
                    fill="url(#qmPricingSale)"
                    animationDuration={prefersReduced ? 0 : 600}
                  />
                  <Area
                    type="monotone"
                    dataKey="avgUnitCost"
                    name="Costo compra / L"
                    stroke="#009fe3"
                    strokeWidth={2.5}
                    fill="url(#qmPricingCost)"
                    animationDuration={prefersReduced ? 0 : 600}
                  />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </div>
        </motion.div>
      </section>

      {/* ==================== 7. STATISTICAL CONCLUSIONS + OPERATIONAL AUDIT ==================== */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Statistical Conclusions (5 cols) */}
        <motion.div
          {...cardMotion(0.24)}
          className="lg:col-span-5 rounded-[22px] bg-[var(--surface)] border border-[var(--line)] p-5 sm:p-6 shadow-xs flex flex-col"
        >
          <div className="mb-3.5">
            <h2 className="text-base font-extrabold text-[var(--text)] flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-[#009fe3]" />
              <span>Conclusiones Estadísticas</span>
            </h2>
            <CardCaption text="Síntesis automática calculada únicamente sobre los registros reales filtrados (separada de las alertas operativas)." />
          </div>

          <div className="space-y-2.5 flex-1">
            {statisticalInsights.length === 0 ? (
              <p className="text-xs text-[var(--text-2)]">
                Carga los archivos o amplía los filtros para generar conclusiones estadísticas.
              </p>
            ) : (
              statisticalInsights.map((ins, i) => (
                <div
                  key={i}
                  className="rounded-2xl bg-[var(--surface-2)] border border-[var(--line)] p-3.5"
                >
                  <span className="text-[10px] font-black uppercase tracking-wider text-[#009fe3] dark:text-[#38bdf8]">
                    {ins.tag}
                  </span>
                  <p className="text-xs font-extrabold text-[var(--text)] mt-0.5">{ins.title}</p>
                  <p className="text-[11.5px] text-[var(--text-2)] mt-1 leading-relaxed">
                    {ins.body}
                  </p>
                </div>
              ))
            )}
          </div>
        </motion.div>

        {/* Operational Audit Panel (7 cols — Strictly no orange/amber) */}
        <motion.div
          {...cardMotion(0.26)}
          className="lg:col-span-7 rounded-[22px] bg-[var(--surface)] border border-[var(--line)] p-5 sm:p-6 shadow-xs flex flex-col"
        >
          <div className="mb-3.5">
            <h2 className="text-base font-extrabold text-[var(--text)] flex items-center gap-2">
              <ShieldAlert className="w-4 h-4 text-red-500" />
              <span>Alertas Operativas y Auditoría de Datos ({visibleAuditIssues.length})</span>
            </h2>
            <CardCaption text="Qué refleja: errores administrativos detectados en Gestión Taller (escritos a mano Cod = 0, ventas con Rebajado = NO, redondeos y stocks negativos) que explican diferencias entre el stock del sistema y el tambor físico." />
          </div>

          <div className="flex flex-wrap gap-1.5 mb-3 print:hidden">
            {[
              { id: "ALL" as const, label: "Todas" },
              { id: "manual_typo" as const, label: "Manuales / Typos" },
              { id: "not_deducted" as const, label: "Sin Rebaje" },
              { id: "rounding_bug" as const, label: "Redondeos" },
              { id: "negative_stock" as const, label: "Stock Negativo" },
            ].map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setAuditTab(t.id)}
                className={`px-3 py-1 rounded-full text-[11px] font-bold transition-colors cursor-pointer ${
                  auditTab === t.id
                    ? "bg-[#2d3139] text-white dark:bg-[#009fe3]"
                    : "bg-[var(--surface-2)] text-[var(--text-2)] hover:text-[var(--text)]"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          <div className="space-y-2 max-h-[290px] overflow-y-auto pr-1">
            {visibleAuditIssues.length === 0 ? (
              <div className="rounded-2xl bg-emerald-500/10 border border-emerald-500/25 p-4 text-xs text-emerald-700 dark:text-emerald-400 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>Sin alertas operativas en esta categoría.</span>
              </div>
            ) : (
              visibleAuditIssues.map((issue) => (
                <div
                  key={issue.id}
                  className={`rounded-2xl p-3.5 border text-xs ${
                    issue.severity === "critical"
                      ? "bg-red-500/6 border-red-500/25"
                      : issue.severity === "warning"
                      ? "bg-[var(--surface-2)] border-[var(--line-strong)]"
                      : "bg-[#009fe3]/6 border-[#009fe3]/25"
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <p className="font-bold text-[var(--text)]">{issue.title}</p>
                    {issue.impactLiters !== undefined && issue.impactLiters > 0 && (
                      <span
                        className={`text-[10px] font-black px-2 py-0.5 rounded-full shrink-0 tabular-nums ${
                          issue.severity === "critical"
                            ? "bg-red-500/15 text-red-700 dark:text-red-300"
                            : "bg-[var(--surface)] text-[var(--text)] border border-[var(--line)]"
                        }`}
                      >
                        {fmtNum(issue.impactLiters, 1)} L
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] text-[var(--text-2)] mt-1 leading-relaxed">
                    {issue.detail}
                  </p>
                </div>
              ))
            )}
          </div>
        </motion.div>
      </section>

      {/* ==================== 8. MODERN SORTABLE RECORDS TABLE ==================== */}
      <motion.section
        {...cardMotion(0.28)}
        className="rounded-[22px] bg-[var(--surface)] border border-[var(--line)] p-5 sm:p-6 shadow-xs"
      >
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 mb-4">
          <div>
            <h2 className="text-base font-extrabold text-[var(--text)]">
              Registro Detallado de Salidas ({processedOrders.length})
            </h2>
            <CardCaption text="Respaldo auditable de los gráficos con cantidades decimales reales, valores en CLP, ordenamiento por columna y exportación directa." />
          </div>

          <div className="flex flex-wrap items-center gap-2 print:hidden">
            <div className="relative flex-1 sm:flex-initial sm:w-64">
              <Search className="w-3.5 h-3.5 text-[var(--text-3)] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={orderSearch}
                onChange={(e) => {
                  setOrderSearch(e.target.value);
                  setOrderPage(1);
                }}
                placeholder="Buscar OT, patente, marca, aceite..."
                className="w-full h-9 pl-8 pr-3 rounded-full bg-[var(--surface-2)] border border-[var(--line)] text-xs text-[var(--text)] focus:outline-none focus:border-[#009fe3]"
              />
            </div>

            <select
              value={pageSize}
              onChange={(e) => {
                setPageSize(Number(e.target.value));
                setOrderPage(1);
              }}
              aria-label="Registros por página"
              className="h-9 px-3 rounded-full bg-[var(--surface-2)] border border-[var(--line)] text-xs font-semibold text-[var(--text)] focus:outline-none focus:border-[#009fe3]"
            >
              {[10, 25, 50, 100].map((n) => (
                <option key={n} value={n}>
                  {n} filas
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Mobile Stacked Cards */}
        <div className="md:hidden space-y-2.5">
          {paginatedOrders.map((o) => (
            <div
              key={o.id}
              className="rounded-2xl bg-[var(--surface-2)] border border-[var(--line)] p-3.5 space-y-1.5 text-xs"
            >
              <div className="flex items-center justify-between">
                <span className="font-black text-[var(--text)]">
                  OT #{o.folio} · {o.date}
                </span>
                <span className="font-black text-emerald-600 dark:text-emerald-400 tabular-nums">
                  {fmtNum(o.exactQty, 2)} L
                </span>
              </div>
              <p className="font-bold text-[var(--text)]">{o.rawName}</p>
              <p className="text-[11px] text-[var(--text-2)]">
                {o.brand} {o.model} · <span className="font-mono">{o.plate}</span>
              </p>
              <div className="flex items-center justify-between pt-1.5 border-t border-[var(--line)] tabular-nums">
                <span className="text-[11px] text-[var(--text-2)]">Costo {fmtCLP(o.totalCost)}</span>
                <span className="font-bold text-[var(--text)]">Venta {fmtCLP(o.totalSale)}</span>
              </div>
            </div>
          ))}
        </div>

        {/* Desktop Sortable Table */}
        <div className="hidden md:block overflow-x-auto rounded-2xl border border-[var(--line)]">
          <table className="w-full text-left text-xs">
            <thead className="bg-[var(--surface-2)] text-[var(--text-2)] uppercase font-bold tracking-wider border-b border-[var(--line)]">
              <tr>
                <th className="py-2.5 px-3.5">
                  <button type="button" onClick={() => handleSort("date")} className="inline-flex items-center gap-1 hover:text-[#009fe3] cursor-pointer">
                    <span>OT / Fecha</span>
                    <SortIcon col="date" />
                  </button>
                </th>
                <th className="py-2.5 px-3.5">
                  <button type="button" onClick={() => handleSort("vehicle")} className="inline-flex items-center gap-1 hover:text-[#009fe3] cursor-pointer">
                    <span>Vehículo</span>
                    <SortIcon col="vehicle" />
                  </button>
                </th>
                <th className="py-2.5 px-3.5">
                  <button type="button" onClick={() => handleSort("oil")} className="inline-flex items-center gap-1 hover:text-[#009fe3] cursor-pointer">
                    <span>Aceite / Viscosidad</span>
                    <SortIcon col="oil" />
                  </button>
                </th>
                <th className="py-2.5 px-3.5 text-right">
                  <button type="button" onClick={() => handleSort("qty")} className="inline-flex items-center gap-1 hover:text-[#009fe3] cursor-pointer ml-auto">
                    <span>Cant. Real</span>
                    <SortIcon col="qty" />
                  </button>
                </th>
                <th className="py-2.5 px-3.5 text-right">
                  <button type="button" onClick={() => handleSort("cost")} className="inline-flex items-center gap-1 hover:text-[#009fe3] cursor-pointer ml-auto">
                    <span>Costo</span>
                    <SortIcon col="cost" />
                  </button>
                </th>
                <th className="py-2.5 px-3.5 text-right">
                  <button type="button" onClick={() => handleSort("sale")} className="inline-flex items-center gap-1 hover:text-[#009fe3] cursor-pointer ml-auto">
                    <span>Venta</span>
                    <SortIcon col="sale" />
                  </button>
                </th>
                <th className="py-2.5 px-3.5 text-right">
                  <button type="button" onClick={() => handleSort("margin")} className="inline-flex items-center gap-1 hover:text-[#009fe3] cursor-pointer ml-auto">
                    <span>Margen</span>
                    <SortIcon col="margin" />
                  </button>
                </th>
                <th className="py-2.5 px-3.5">Auditoría</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--line)]">
              {paginatedOrders.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-8 text-center text-xs text-[var(--text-2)]">
                    No se encontraron registros con los filtros actuales.
                  </td>
                </tr>
              ) : (
                paginatedOrders.map((o) => (
                  <tr key={o.id} className="hover:bg-[var(--surface-2)] transition-colors">
                    <td className="py-2.5 px-3.5 whitespace-nowrap">
                      <span className="font-bold text-[var(--text)]">#{o.folio}</span>
                      <span className="block text-[10px] text-[var(--text-3)]">{o.date}</span>
                    </td>
                    <td className="py-2.5 px-3.5">
                      <span className="font-semibold text-[var(--text)]">
                        {o.brand} {o.model}
                      </span>
                      <span className="block text-[10px] text-[var(--text-3)] font-mono">{o.plate || "—"}</span>
                    </td>
                    <td className="py-2.5 px-3.5 max-w-[260px]">
                      <span className="font-semibold text-[var(--text)] block truncate" title={o.rawName}>
                        {o.rawName}
                      </span>
                      <span className="text-[10px] text-[var(--text-3)]">
                        <span className="font-mono">{o.code}</span> · {o.viscosity}
                      </span>
                    </td>
                    <td className="py-2.5 px-3.5 text-right whitespace-nowrap tabular-nums">
                      <span className="font-black text-emerald-600 dark:text-emerald-400">
                        {fmtNum(o.exactQty, 2)} L
                      </span>
                      {o.wasRounded && (
                        <span className="block text-[10px] text-[#009fe3]" title="Redondeado por Gestión Taller">
                          orig: {o.qtyColumn}
                        </span>
                      )}
                    </td>
                    <td className="py-2.5 px-3.5 text-right whitespace-nowrap text-[var(--text-2)] tabular-nums">
                      {fmtCLP(o.totalCost)}
                    </td>
                    <td className="py-2.5 px-3.5 text-right whitespace-nowrap font-bold text-[var(--text)] tabular-nums">
                      {fmtCLP(o.totalSale)}
                    </td>
                    <td className="py-2.5 px-3.5 text-right whitespace-nowrap font-bold text-emerald-600 dark:text-emerald-400 tabular-nums">
                      {fmtCLP(o.margin)}
                    </td>
                    <td className="py-2.5 px-3.5 whitespace-nowrap">
                      <div className="flex flex-wrap gap-1">
                        {o.isManual && (
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-red-500/12 text-red-600 dark:text-red-400">
                            Manual Cod=0
                          </span>
                        )}
                        {!o.isManual && o.rebajado !== "SI" && (
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-red-500/12 text-red-600 dark:text-red-400">
                            Sin Rebaje
                          </span>
                        )}
                        {o.wasRounded && (
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#009fe3]/12 text-[#009fe3] dark:text-[#38bdf8]">
                            Decimal corr.
                          </span>
                        )}
                        {!o.isManual && o.rebajado === "SI" && !o.wasRounded && (
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/12 text-emerald-700 dark:text-emerald-400">
                            OK
                          </span>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Footer */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-4 text-xs text-[var(--text-2)] print:hidden">
          <span>
            Mostrando{" "}
            <strong className="text-[var(--text)]">
              {processedOrders.length === 0 ? 0 : (safeOrderPage - 1) * pageSize + 1}–
              {Math.min(safeOrderPage * pageSize, processedOrders.length)}
            </strong>{" "}
            de <strong className="text-[var(--text)]">{processedOrders.length}</strong> registros
          </span>
          {totalOrderPages > 1 && (
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                disabled={safeOrderPage <= 1}
                onClick={() => setOrderPage((p) => Math.max(1, p - 1))}
                className="px-3 py-1 rounded-full bg-[var(--surface-2)] border border-[var(--line)] font-semibold disabled:opacity-40 hover:border-[#009fe3] cursor-pointer"
              >
                Anterior
              </button>
              <span className="px-2 font-bold tabular-nums">
                {safeOrderPage} / {totalOrderPages}
              </span>
              <button
                type="button"
                disabled={safeOrderPage >= totalOrderPages}
                onClick={() => setOrderPage((p) => Math.min(totalOrderPages, p + 1))}
                className="px-3 py-1 rounded-full bg-[var(--surface-2)] border border-[var(--line)] font-semibold disabled:opacity-40 hover:border-[#009fe3] cursor-pointer"
              >
                Siguiente
              </button>
            </div>
          )}
        </div>
      </motion.section>
    </div>
  );
}
