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
  AlertTriangle,
  CheckCircle2,
  FileSpreadsheet,
  Search,
  Trash2,
  TrendingUp,
  TrendingDown,
  Minus,
  SlidersHorizontal,
  HelpCircle,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  X,
  ChevronDown,
  ChevronUp,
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
  availableYears: [],
  financialDateRange: { fromIso: null, toIso: null },
  dateRange: { from: "-", to: "-", fromIso: "2026-01-01", toIso: "2026-01-01", totalDays: 1 },
  oils: [],
  barrelCycles: [],
  monthlySeries: [],
  orders: [],
  specialMovements: [],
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
    totalAdjustmentsLiters: 0,
    totalInternalUseLiters: 0,
  },
};

// Strict QM Telemetry Palette: Emerald predominant for consumption, QM Cyan brand, Charcoal/Slate neutral. ZERO orange/amber.
const DONUT_COLORS = [
  "#10b981",
  "#009fe3",
  "#059669",
  "#2d3139",
  "#38bdf8",
  "#34d399",
  "#64748b",
  "#0f766e",
];

type SortColumn = "date" | "vehicle" | "oil" | "qty" | "cost" | "sale" | "margin";
type AuditTabId =
  | "stock_adjustment"
  | "internal_use"
  | "fugas"
  | "negative_stock"
  | "ALL";

function fmtCLP(val: number): string {
  return `$${Math.round(val).toLocaleString("es-CL")}`;
}

function fmtNum(val: number, decimals = 1): string {
  return val.toLocaleString("es-CL", {
    minimumFractionDigits: 0,
    maximumFractionDigits: decimals,
  });
}

/** Quiet, Linear-style interactive explanation popover instead of verbose paragraph walls */
function InfoTip({ text }: { text: string }) {
  const [open, setOpen] = useState(false);
  return (
    <span
      className="relative inline-flex items-center"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
    >
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          setOpen((v) => !v);
        }}
        aria-label="Más información"
        className="text-[var(--text-3)] hover:text-[#009fe3] transition-colors cursor-pointer p-0.5 rounded-full"
      >
        <HelpCircle className="w-3.5 h-3.5" />
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 4, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 2, scale: 0.98 }}
            transition={{ duration: 0.14 }}
            className="pointer-events-none absolute left-1/2 -translate-x-1/2 bottom-full mb-2 z-40 w-64 rounded-xl bg-[#0f172a] dark:bg-[#1e293b] text-slate-100 text-[11px] leading-relaxed font-normal px-3 py-2 shadow-xl border border-white/10 normal-case tracking-normal text-left"
          >
            {text}
          </motion.div>
        )}
      </AnimatePresence>
    </span>
  );
}

function DeltaPill({
  delta,
  label,
}: {
  delta: number | null;
  label?: string;
}) {
  if (delta === null) {
    return (
      <span className="inline-flex items-center gap-1 text-[11px] text-[var(--text-3)]">
        <Minus className="w-3 h-3" />
        <span>Sin base previa</span>
      </span>
    );
  }
  if (Math.abs(delta) < 0.05) {
    return (
      <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[var(--text-2)] tabular-nums">
        <Minus className="w-3 h-3" />
        <span>0,0%</span>
        {label && <span className="text-[var(--text-3)] hidden sm:inline">{label}</span>}
      </span>
    );
  }
  const isUp = delta > 0;
  return (
    <span
      title="Variación estadística respecto al período anterior equivalente"
      className={`inline-flex items-center gap-1 text-[11px] font-medium tabular-nums ${
        isUp
          ? "text-emerald-600 dark:text-emerald-400"
          : "text-red-600 dark:text-red-400"
      }`}
    >
      {isUp ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
      <span>
        {isUp ? "+" : ""}
        {delta.toLocaleString("es-CL", { maximumFractionDigits: 1 })}%
      </span>
      {label && <span className="text-[var(--text-3)] font-normal hidden sm:inline">{label}</span>}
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
    <div className="h-8 w-20 shrink-0 opacity-90">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 2, right: 2, bottom: 2, left: 2 }}>
          <Area
            type="monotone"
            dataKey="v"
            stroke={stroke}
            strokeWidth={1.75}
            fill={stroke}
            fillOpacity={0.12}
            isAnimationActive={false}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

export function AdminOilReports({ canUploadData }: { canUploadData: boolean }) {
  const prefersReduced = useReducedMotion();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const auditSectionRef = useRef<HTMLDivElement>(null);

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
  const [showUploadDrawer, setShowUploadDrawer] = useState(false);
  const [uploadNotice, setUploadNotice] = useState<string | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const report = publishedReport ?? EMPTY_REPORT;

  // Global synchronized filters (URL-synced)
  const [selectedYear, setSelectedYear] = useState<string>("2026"); // "ALL" | "2026" | "2025"
  const [scope, setScope] = useState<"full_period" | "since_restock" | "custom">("full_period");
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

  // Visual toggles
  const [showSecondaryOils, setShowSecondaryOils] = useState<boolean>(false);
  const [donutMode, setDonutMode] = useState<"oil" | "viscosity" | "brand" | "cost">("oil");
  const [rankingMetric, setRankingMetric] = useState<"liters" | "sale" | "ots">("liters");
  const [comparisonPanelTab, setComparisonPanelTab] = useState<"cycles" | "pricing">("cycles");
  const [auditTab, setAuditTab] = useState<AuditTabId>("stock_adjustment");

  // Detailed records table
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
        const rep = res.data.report;
        setPublishedReport(rep);
        setPublishedMeta({
          publishedBy: res.data.publishedBy,
          publishedAt: res.data.publishedAt,
        });
        // Default year to latest available year (e.g. 2026) unless URL overrides it
        const urlYear = new URLSearchParams(window.location.search).get("oil_year");
        if (!urlYear && rep.availableYears && rep.availableYears.length > 0) {
          setSelectedYear(rep.availableYears[0]);
        }
      }
      setIsLoadingInitial(false);
    })();

    try {
      const params = new URLSearchParams(window.location.search);
      if (params.get("oil_year")) setSelectedYear(params.get("oil_year")!);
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

  // Sync active filters to URL query params cleanly
  useEffect(() => {
    try {
      const url = new URL(window.location.href);
      const setOrDelete = (k: string, v: string, def: string) => {
        if (!v || v === def) url.searchParams.delete(k);
        else url.searchParams.set(k, v);
      };
      setOrDelete("oil_year", selectedYear, "2026");
      setOrDelete("oil_scope", scope, "full_period");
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
    selectedYear,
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
          recognized.push(file.name);
        } else if (kind === "movimientos") {
          nextRaw.movimientos = { fileName: file.name, table };
          recognized.push(file.name);
        } else if (kind === "gastos") {
          nextRaw.gastos = { fileName: file.name, table };
          recognized.push(file.name);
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
        `Formato no reconocido en: ${unknownFiles.join(", ")}. Sube productos.csv, movimientos.csv o gastos.csv.`
      );
      return;
    }

    setLoadedRaw(nextRaw);
    const built = buildOilAnalyticsReport(nextRaw);
    setPublishedReport(built);
    setDateFrom(built.dateRange.fromIso);
    setDateTo(built.dateRange.toIso);
    if (built.availableYears.length > 0) setSelectedYear(built.availableYears[0]);
    setSelectedOilCode("ALL");
    setSelectedViscosity("ALL");
    setSelectedOilBrand("ALL");
    setSelectedVehicleBrand("ALL");
    setSelectedClient("ALL");
    setOrderPage(1);
    setIsProcessing(false);

    setIsPublishing(true);
    const saveRes = await savePublishedOilReportAction(built);
    setIsPublishing(false);

    if (saveRes.success && saveRes.publishedBy && saveRes.publishedAt) {
      setPublishedMeta({
        publishedBy: saveRes.publishedBy,
        publishedAt: saveRes.publishedAt,
      });
      setUploadNotice(`Actualizado y publicado para Gerencia (${recognized.join(", ")}).`);
      setShowUploadDrawer(false);
    } else {
      setUploadError(saveRes.error || "Procesado localmente, pero falló el guardado en Supabase.");
    }
  };

  const resetAllFilters = useCallback(() => {
    setSelectedYear(report.availableYears?.[0] || "2026");
    setScope("full_period");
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
  }, [report.availableYears, report.dateRange.fromIso, report.dateRange.toIso]);

  const handleClearPublished = async () => {
    if (!canUploadData) return;
    if (!confirm("¿Eliminar el reporte publicado actualmente para Gerencia?")) return;
    const res = await deletePublishedOilReportAction();
    if (!res.success) {
      setUploadError(res.error || "No se pudo eliminar.");
      return;
    }
    setLoadedRaw({});
    setPublishedReport(null);
    setPublishedMeta(null);
    setUploadNotice("Reporte eliminado.");
  };

  const jumpToAuditTab = (tab: AuditTabId) => {
    setAuditTab(tab);
    auditSectionRef.current?.scrollIntoView({ behavior: prefersReduced ? "auto" : "smooth", block: "start" });
  };

  // Dynamic filter options from real data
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

  // Filtered oils for Liquid Gauges
  const filteredOils = useMemo(() => {
    return report.oils.filter((o) => {
      if (selectedOilCode !== "ALL" && o.code !== selectedOilCode) return false;
      if (selectedViscosity !== "ALL" && o.viscosity !== selectedViscosity) return false;
      if (selectedOilBrand !== "ALL" && o.oilBrand !== selectedOilBrand) return false;
      return true;
    });
  }, [report.oils, selectedOilCode, selectedViscosity, selectedOilBrand]);

  const primaryBarrelOils = useMemo(() => filteredOils.filter((o) => o.isBarrel208), [filteredOils]);
  const secondaryOils = useMemo(() => filteredOils.filter((o) => !o.isBarrel208), [filteredOils]);

  const activeOilCodesSet = useMemo(() => new Set(filteredOils.map((o) => o.code)), [filteredOils]);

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

  // Current window orders + clean apples-to-apples previous period comparison
  const { currentOrders, comparisonCurrentOrders, previousOrders, comparisonLabel, activePeriodText } =
    useMemo(() => {
      const entityFiltered = report.orders.filter(matchesEntityFilters);

      // 1. Custom Date Range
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
          comparisonLabel: "vs rango anterior",
          activePeriodText: `${fromIso.split("-").reverse().join("-")} al ${toIso.split("-").reverse().join("-")}`,
        };
      }

      // 2. Since Last Restock (use previous closed barrel seamlessly if latest barrel loaded today with 0 sales)
      if (scope === "since_restock") {
        const leadOil =
          filteredOils.find((o) => o.isBarrel208 && o.lastRestockIso) ||
          filteredOils.find((o) => o.lastRestockIso);

        // If lead barrel was loaded today with 0 sales, fall back cleanly to the just-closed cycle so KPIs aren't blank
        const usePrevClosed =
          leadOil &&
          leadOil.kardexNetSinceRestock === 0 &&
          leadOil.prevBarrelSummary !== null;

        if (usePrevClosed && leadOil?.prevBarrelSummary) {
          const ps = leadOil.prevBarrelSummary;
          const startIso = ps.startDate.split("-").reverse().join("-");
          const endIso = ps.endDate.split("-").reverse().join("-");
          const startTs = new Date(`${startIso}T00:00:00`).getTime();
          const endTs = new Date(`${endIso}T23:59:59`).getTime();
          const spanMs = Math.max(86400000, endTs - startTs);
          const prevEndTs = startTs - 1;
          const prevStartTs = prevEndTs - spanMs;

          const cur = entityFiltered.filter((o) => o.ts >= startTs && o.ts <= endTs);
          const prev = entityFiltered.filter((o) => o.ts >= prevStartTs && o.ts <= prevEndTs);
          return {
            currentOrders: cur,
            comparisonCurrentOrders: cur,
            previousOrders: prev,
            comparisonLabel: `vs ${ps.days}d previos`,
            activePeriodText: `Último barril cerrado (${ps.startDate} → ${ps.endDate})`,
          };
        }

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

          const curWindow = entityFiltered.filter((o) => o.ts >= startTs && o.ts <= endTs);
          const prevWindow = entityFiltered.filter((o) => o.ts >= prevStartTs && o.ts <= prevEndTs);
          return {
            currentOrders: cur,
            comparisonCurrentOrders: curWindow,
            previousOrders: prevWindow,
            comparisonLabel: `vs ${leadOil.daysSinceRestock}d previos`,
            activePeriodText: `Desde carga ${leadOil.lastRestockDate}`,
          };
        }

        return {
          currentOrders: cur,
          comparisonCurrentOrders: cur,
          previousOrders: [] as OilAnalyticsReport["orders"],
          comparisonLabel: "",
          activePeriodText: `Desde última carga`,
        };
      }

      // 3. Year / Full Period Mode
      if (selectedYear !== "ALL") {
        const curYearOrders = entityFiltered.filter((o) => o.dateIso.startsWith(selectedYear));
        const prevYearStr = String(Number(selectedYear) - 1);
        const prevYearOrders = entityFiltered.filter((o) => o.dateIso.startsWith(prevYearStr));
        return {
          currentOrders: curYearOrders,
          comparisonCurrentOrders: curYearOrders,
          previousOrders: prevYearOrders,
          comparisonLabel: prevYearOrders.length > 0 ? `vs ${prevYearStr}` : "",
          activePeriodText: `Año ${selectedYear}`,
        };
      }

      // All years combined (compare latest year vs prior year if 2+ years exist)
      const years = report.availableYears || [];
      if (years.length >= 2) {
        const latest = entityFiltered.filter((o) => o.dateIso.startsWith(years[0]));
        const prior = entityFiltered.filter((o) => o.dateIso.startsWith(years[1]));
        return {
          currentOrders: entityFiltered,
          comparisonCurrentOrders: latest,
          previousOrders: prior,
          comparisonLabel: `${years[0]} vs ${years[1]}`,
          activePeriodText: `Histórico ${years[years.length - 1]}–${years[0]}`,
        };
      }

      return {
        currentOrders: entityFiltered,
        comparisonCurrentOrders: entityFiltered,
        previousOrders: [] as OilAnalyticsReport["orders"],
        comparisonLabel: "",
        activePeriodText: `${report.dateRange.from} al ${report.dateRange.to}`,
      };
    }, [report, matchesEntityFilters, scope, selectedYear, dateFrom, dateTo, filteredOils]);

  // Period Comparison KPIs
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

  // Operational telemetry strip numbers (filtered by year & oil!)
  const operationalStrip = useMemo(() => {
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
      .filter((o) => (o.stockDisplay ?? o.stockActual) > 0)
      .reduce((s, o) => s + (o.stockDisplay ?? o.stockActual), 0);
    const totalLeakage = filteredOils.reduce((s, o) => s + o.fugasLitrosNoRebajados, 0);
    const negativeCount = filteredOils.filter((o) => (o.stockDisplay ?? o.stockActual) < 0).length;

    const specs = (report.specialMovements || []).filter((s) => {
      if (selectedYear !== "ALL" && scope === "full_period" && s.year !== selectedYear) return false;
      if (selectedOilCode !== "ALL" && s.code !== selectedOilCode) return false;
      return true;
    });
    const adjustmentsL = Math.round(
      specs.filter((s) => s.kind === "adjustment").reduce((a, b) => a + b.liters, 0) * 10
    ) / 10;
    const internalL = Math.round(
      specs.filter((s) => s.kind === "internal_use").reduce((a, b) => a + b.liters, 0) * 10
    ) / 10;

    return {
      topOil: top,
      topSharePct: top && totalL > 0 ? Math.round((top.liters / totalL) * 1000) / 10 : 0,
      positiveStockTotal: Math.round(positiveStockTotal * 10) / 10,
      totalLeakage: Math.round(totalLeakage * 10) / 10,
      negativeCount,
      adjustmentsL,
      internalL,
    };
  }, [currentOrders, filteredOils, report.specialMovements, selectedYear, scope, selectedOilCode]);

  // Evolution Chart Series
  const evolutionData = useMemo(() => {
    const canCompare = comparePrevious && previousOrders.length > 0 && selectedYear !== "ALL";
    return buildEvolutionSeries(
      canCompare && scope === "since_restock" ? comparisonCurrentOrders : currentOrders,
      canCompare ? previousOrders : [],
      granularity,
      canCompare
    );
  }, [currentOrders, comparisonCurrentOrders, previousOrders, granularity, comparePrevious, scope, selectedYear]);

  const sparklines = useMemo(() => {
    const tail = evolutionData.slice(-8);
    return {
      liters: tail.map((b) => ({ v: b.liters })),
      cost: tail.map((b) => ({ v: b.cost })),
      ots: tail.map((b) => ({ v: b.ots })),
      avg: tail.map((b) => ({ v: b.ots > 0 ? Math.round((b.liters / b.ots) * 10) / 10 : 0 })),
    };
  }, [evolutionData]);

  // Donut Distribution Data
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
        shortLabel: x.label.length > 22 ? `${x.label.slice(0, 22)}…` : x.label,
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

  // Vehicle Brand Ranking (only records with vehicle info from gastos.csv)
  const vehicleRanking = useMemo(() => {
    const map = new Map<
      string,
      { brand: string; liters: number; sale: number; cost: number; ots: number; vehicles: Set<string> }
    >();
    for (const o of currentOrders) {
      if (!o.brand) continue;
      const b = o.brand;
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
        displayVal:
          rankingMetric === "liters"
            ? Math.round(x.liters * 10) / 10
            : rankingMetric === "sale"
            ? Math.round(x.sale)
            : x.ots,
      }))
      .sort((a, b) => b.displayVal - a.displayVal)
      .slice(0, 8);
  }, [currentOrders, rankingMetric]);

  // Barrel cycles filtered by active oil & year
  const visibleCycles = useMemo(() => {
    return report.barrelCycles.filter((c) => {
      if (selectedOilCode !== "ALL" && c.oilCode !== selectedOilCode) return false;
      if (selectedOilCode === "ALL" && !activeOilCodesSet.has(c.oilCode)) return false;
      if (selectedYear !== "ALL" && scope === "full_period") {
        const startsInYear = c.startIso.startsWith(selectedYear);
        const endsInYear = c.endIso.startsWith(selectedYear);
        if (!startsInYear && !endsInYear) return false;
      }
      // Show 105828 by default if ALL selected so cycles don't mix 3 different barrel codes on one X-axis
      if (selectedOilCode === "ALL" && c.oilCode !== "105828") return false;
      return true;
    });
  }, [report.barrelCycles, selectedOilCode, activeOilCodesSet, selectedYear, scope]);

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

  // Audit issues filtered by active tab, oil & year
  const visibleAuditIssues = useMemo(() => {
    return report.auditIssues.filter((a) => {
      if (auditTab === "fugas") {
        if (a.type !== "manual_typo" && a.type !== "not_deducted") return false;
      } else if (auditTab !== "ALL" && a.type !== auditTab) {
        return false;
      }
      if (selectedOilCode !== "ALL" && a.code && a.code !== "0" && a.code !== selectedOilCode) {
        return false;
      }
      if (selectedYear !== "ALL" && scope === "full_period" && a.dateIso && !a.dateIso.startsWith(selectedYear)) {
        return false;
      }
      return true;
    });
  }, [report.auditIssues, auditTab, selectedOilCode, selectedYear, scope]);

  // Active filter chips
  const activeFilterChips = useMemo(() => {
    const chips: { key: string; label: string; clear: () => void }[] = [];
    if (selectedOilCode !== "ALL") {
      chips.push({ key: "oil", label: `Aceite: ${selectedOilCode}`, clear: () => setSelectedOilCode("ALL") });
    }
    if (selectedViscosity !== "ALL") {
      chips.push({ key: "visc", label: `Viscosidad: ${selectedViscosity}`, clear: () => setSelectedViscosity("ALL") });
    }
    if (selectedOilBrand !== "ALL") {
      chips.push({ key: "obrand", label: `Marca: ${selectedOilBrand}`, clear: () => setSelectedOilBrand("ALL") });
    }
    if (selectedVehicleBrand !== "ALL") {
      chips.push({ key: "vbrand", label: `Vehículo: ${selectedVehicleBrand}`, clear: () => setSelectedVehicleBrand("ALL") });
    }
    if (selectedClient !== "ALL") {
      chips.push({ key: "client", label: `Cliente: ${selectedClient.slice(0, 18)}`, clear: () => setSelectedClient("ALL") });
    }
    if (!includeManual) {
      chips.push({ key: "manual", label: "Sin manuales Cod=0", clear: () => setIncludeManual(true) });
    }
    return chips;
  }, [selectedOilCode, selectedViscosity, selectedOilBrand, selectedVehicleBrand, selectedClient, includeManual]);

  // Table search & sorting
  const handleSort = (col: SortColumn) => {
    if (sortCol === col) setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    else {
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
    if (sortCol !== col) return <ArrowUpDown className="w-3 h-3 opacity-35" />;
    return sortDir === "asc" ? (
      <ArrowUp className="w-3 h-3 text-[#009fe3]" />
    ) : (
      <ArrowDown className="w-3 h-3 text-[#009fe3]" />
    );
  };

  if (isLoadingInitial || isProcessing) {
    return <OilDashboardSkeleton />;
  }

  if (!publishedReport) {
    return (
      <div className="rounded-2xl bg-[var(--surface)] border border-[var(--line)] p-10 text-center max-w-xl mx-auto my-8 space-y-5">
        <div className="relative h-10 w-28 mx-auto bg-white rounded-lg px-2 py-1 border border-[var(--line)]">
          <Image src="/logo-qm.png" alt="Quality Maule SpA" fill sizes="112px" className="object-contain p-1" />
        </div>
        <div className="space-y-1.5">
          <h2 className="text-lg font-semibold text-[var(--text)]">
            {canUploadData ? "Sin reporte de aceites publicado" : "Reporte en preparación"}
          </h2>
          <p className="text-sm text-[var(--text-2)] max-w-md mx-auto">
            {canUploadData
              ? "Carga los 3 archivos CSV de Gestión Taller (productos, movimientos y gastos) para habilitar la vista a Gerencia."
              : "Informática aún no ha publicado la última actualización de consumo de aceites."}
          </p>
        </div>
        {canUploadData && (
          <div>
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
              className="inline-flex items-center gap-2 h-10 px-5 rounded-full text-xs font-semibold text-white bg-[#009fe3] hover:bg-[#0088c6] transition-colors cursor-pointer"
            >
              <Upload className="w-3.5 h-3.5" />
              <span>Cargar y Publicar CSVs</span>
            </button>
            {uploadError && <p className="mt-3 text-xs text-red-600 dark:text-red-400">{uploadError}</p>}
          </div>
        )}
      </div>
    );
  }

  const publishedDateFormatted = publishedMeta?.publishedAt
    ? new Date(publishedMeta.publishedAt).toLocaleDateString("es-CL", {
        timeZone: "America/Santiago",
        day: "2-digit",
        month: "short",
        year: "numeric",
      })
    : null;

  const subtleFade = (delay = 0) =>
    prefersReduced
      ? {}
      : {
          initial: { opacity: 0, y: 8 },
          animate: { opacity: 1, y: 0 },
          transition: { duration: 0.3, delay, ease: [0.22, 1, 0.36, 1] as const },
        };

  const yearsList = report.availableYears?.length ? report.availableYears : ["2026"];
  const hasFinancialDataInWindow = periodComparison.financialOrdersCount > 0;
  const displayedOils =
    selectedOilCode !== "ALL"
      ? filteredOils
      : showSecondaryOils
      ? filteredOils
      : primaryBarrelOils.length > 0
      ? primaryBarrelOils
      : filteredOils;

  return (
    <div className="space-y-6 print:space-y-4">
      {/* ==================== 1. CLEAN ARCHITECTURAL HEADER ==================== */}
      <motion.header
        {...subtleFade(0)}
        className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-5 border-b border-[var(--line)]"
      >
        <div className="flex items-center gap-4">
          <div className="relative h-10 w-24 shrink-0 bg-white rounded-xl px-2 py-1 border border-[var(--line)]">
            <Image src="/logo-qm.png" alt="Quality Maule SpA" fill sizes="96px" className="object-contain p-1" />
          </div>
          <div>
            <h1 className="text-xl sm:text-2xl font-semibold text-[var(--text)] tracking-tight leading-tight">
              Consumo de Aceites
            </h1>
            <p className="text-xs text-[var(--text-2)] mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5">
              <span className="font-medium text-[#009fe3] dark:text-[#38bdf8]">{activePeriodText}</span>
              <span className="text-[var(--text-3)]">·</span>
              <span>Base {report.dateRange.from} – {report.dateRange.to}</span>
              {publishedDateFormatted && (
                <>
                  <span className="text-[var(--text-3)]">·</span>
                  <span>Actualizado {publishedDateFormatted}</span>
                </>
              )}
            </p>
          </div>
        </div>

        {/* Quiet Action Controls */}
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
                onClick={() => setShowUploadDrawer((v) => !v)}
                className={`inline-flex items-center gap-1.5 h-8 px-3.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                  showUploadDrawer
                    ? "bg-[#009fe3]/10 text-[#009fe3] border border-[#009fe3]/30"
                    : "bg-[#009fe3] hover:bg-[#0088c6] text-white"
                }`}
              >
                <Upload className="w-3.5 h-3.5" />
                <span>{isPublishing ? "Publicando..." : "Actualizar CSV"}</span>
              </button>
            </>
          )}
          <button
            type="button"
            onClick={() => exportOilReportToExcel(report, activePeriodText, processedOrders)}
            className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg text-xs font-medium text-[var(--text)] bg-[var(--surface)] border border-[var(--line)] hover:border-[var(--line-strong)] transition-colors cursor-pointer"
          >
            <Download className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
            <span>Excel</span>
          </button>
          <button
            type="button"
            onClick={() => exportOilOrdersToCsv(processedOrders)}
            className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg text-xs font-medium text-[var(--text)] bg-[var(--surface)] border border-[var(--line)] hover:border-[var(--line-strong)] transition-colors cursor-pointer"
          >
            <FileDown className="w-3.5 h-3.5 text-[#009fe3]" />
            <span>CSV</span>
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 h-8 px-2.5 rounded-lg text-xs font-medium text-[var(--text-2)] bg-[var(--surface)] border border-[var(--line)] hover:text-[var(--text)] transition-colors cursor-pointer"
            title="Imprimir o guardar PDF"
          >
            <Printer className="w-3.5 h-3.5" />
          </button>
        </div>
      </motion.header>

      {/* Collapsible Super Admin CSV Drawer (Hidden by default so dashboard stays spotless) */}
      <AnimatePresence>
        {canUploadData && showUploadDrawer && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden print:hidden"
          >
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
              className={`rounded-2xl border border-dashed p-4 transition-colors flex flex-col md:flex-row md:items-center justify-between gap-3 ${
                isDragging
                  ? "border-[#009fe3] bg-[#009fe3]/6"
                  : "border-[var(--line-strong)] bg-[var(--surface)]"
              }`}
            >
              <div className="flex items-center gap-3">
                <FileSpreadsheet className="w-4 h-4 text-[#009fe3] shrink-0" />
                <div className="text-xs">
                  <p className="font-medium text-[var(--text)]">
                    Arrastra o selecciona productos.csv, movimientos.csv y gastos.csv
                  </p>
                  <p className="text-[var(--text-2)] mt-0.5">
                    Se normalizan automáticamente bidones 4L, mermas, uso interno y decimales antes de publicar en Supabase.
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="h-8 px-3.5 rounded-lg text-xs font-medium text-white bg-[#009fe3] hover:bg-[#0088c6] transition-colors cursor-pointer"
                >
                  Seleccionar archivos
                </button>
                <button
                  type="button"
                  onClick={handleClearPublished}
                  className="inline-flex items-center gap-1 h-8 px-2.5 rounded-lg text-xs font-medium text-red-600 dark:text-red-400 hover:bg-red-500/10 transition-colors cursor-pointer"
                  title="Eliminar snapshot publicado"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {(uploadNotice || uploadError) && (
        <div
          className={`rounded-xl px-3.5 py-2 text-xs font-medium flex items-center justify-between gap-2 ${
            uploadError
              ? "bg-red-500/10 text-red-600 dark:text-red-400"
              : "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400"
          }`}
        >
          <span className="flex items-center gap-2">
            {uploadError ? <AlertTriangle className="w-3.5 h-3.5" /> : <CheckCircle2 className="w-3.5 h-3.5" />}
            {uploadError || uploadNotice}
          </span>
          <button
            type="button"
            onClick={() => {
              setUploadNotice(null);
              setUploadError(null);
            }}
            className="opacity-70 hover:opacity-100 cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* ==================== 2. MINIMALIST UNIFIED FILTER TOOLBAR ==================== */}
      <motion.section {...subtleFade(0.03)} className="space-y-2.5 print:hidden">
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          {/* Left: Year + Window Segmented Controls */}
          <div className="flex flex-wrap items-center gap-2">
            {/* Year Selector */}
            <div className="inline-flex p-0.5 rounded-lg bg-[var(--surface-2)] border border-[var(--line)]">
              {yearsList.map((yr) => (
                <button
                  key={yr}
                  type="button"
                  onClick={() => {
                    setSelectedYear(yr);
                    if (scope !== "full_period") setScope("full_period");
                    setOrderPage(1);
                  }}
                  className={`px-3 py-1 rounded-md text-xs font-medium transition-all cursor-pointer tabular-nums ${
                    scope === "full_period" && selectedYear === yr
                      ? "bg-[var(--surface)] text-[var(--text)] shadow-2xs"
                      : "text-[var(--text-2)] hover:text-[var(--text)]"
                  }`}
                >
                  {yr}
                </button>
              ))}
              {yearsList.length > 1 && (
                <button
                  type="button"
                  onClick={() => {
                    setSelectedYear("ALL");
                    if (scope !== "full_period") setScope("full_period");
                    setOrderPage(1);
                  }}
                  className={`px-3 py-1 rounded-md text-xs font-medium transition-all cursor-pointer ${
                    scope === "full_period" && selectedYear === "ALL"
                      ? "bg-[var(--surface)] text-[var(--text)] shadow-2xs"
                      : "text-[var(--text-2)] hover:text-[var(--text)]"
                  }`}
                >
                  Todos
                </button>
              )}
            </div>

            {/* Secondary Window Mode */}
            <div className="inline-flex p-0.5 rounded-lg bg-[var(--surface-2)] border border-[var(--line)]">
              <button
                type="button"
                onClick={() => {
                  setScope("since_restock");
                  setOrderPage(1);
                }}
                className={`px-2.5 py-1 rounded-md text-xs font-medium transition-all cursor-pointer ${
                  scope === "since_restock"
                    ? "bg-[#009fe3] text-white"
                    : "text-[var(--text-2)] hover:text-[var(--text)]"
                }`}
              >
                Último barril
              </button>
              <button
                type="button"
                onClick={() => {
                  setScope("custom");
                  if (!dateFrom) {
                    setDateFrom(report.dateRange.fromIso);
                    setDateTo(report.dateRange.toIso);
                  }
                  setOrderPage(1);
                }}
                className={`px-2.5 py-1 rounded-md text-xs font-medium transition-all cursor-pointer ${
                  scope === "custom"
                    ? "bg-[#009fe3] text-white"
                    : "text-[var(--text-2)] hover:text-[var(--text)]"
                }`}
              >
                Fechas
              </button>
            </div>

            {/* Granularity */}
            <div className="inline-flex p-0.5 rounded-lg bg-[var(--surface-2)] border border-[var(--line)]">
              {(
                [
                  { id: "monthly", label: "Mes" },
                  { id: "weekly", label: "Sem" },
                  { id: "daily", label: "Día" },
                ] as const
              ).map((g) => (
                <button
                  key={g.id}
                  type="button"
                  onClick={() => setGranularity(g.id)}
                  className={`px-2.5 py-1 rounded-md text-xs font-medium transition-all cursor-pointer ${
                    granularity === g.id
                      ? "bg-[var(--surface)] text-[var(--text)] shadow-2xs"
                      : "text-[var(--text-2)] hover:text-[var(--text)]"
                  }`}
                >
                  {g.label}
                </button>
              ))}
            </div>
          </div>

          {/* Right: Oil dropdown + More filters */}
          <div className="flex flex-wrap items-center gap-2">
            <select
              value={selectedOilCode}
              onChange={(e) => {
                setSelectedOilCode(e.target.value);
                setOrderPage(1);
              }}
              aria-label="Filtrar por aceite"
              className="h-8 px-3 rounded-lg bg-[var(--surface)] border border-[var(--line)] text-xs font-medium text-[var(--text)] focus:outline-none focus:border-[#009fe3] max-w-[220px]"
            >
              <option value="ALL">Todos los aceites ({report.oils.length})</option>
              {report.oils.map((o) => (
                <option key={o.code} value={o.code}>
                  {o.code} · {o.cleanName}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={() => setShowMoreFilters((v) => !v)}
              className={`inline-flex items-center gap-1.5 h-8 px-3 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                showMoreFilters || activeFilterChips.length > 0
                  ? "bg-[#009fe3]/8 text-[#009fe3] border-[#009fe3]/30"
                  : "bg-[var(--surface)] text-[var(--text-2)] border-[var(--line)] hover:text-[var(--text)]"
              }`}
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span>Filtros</span>
              {activeFilterChips.length > 0 && (
                <span className="ml-0.5 text-[10px] font-semibold tabular-nums">
                  ({activeFilterChips.length})
                </span>
              )}
            </button>
          </div>
        </div>

        {/* Expandable Advanced Filters / Custom Dates */}
        <AnimatePresence>
          {(scope === "custom" || showMoreFilters) && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.18 }}
              className="overflow-hidden"
            >
              <div className="rounded-xl bg-[var(--surface)] border border-[var(--line)] p-3 flex flex-wrap items-center gap-2.5">
                {scope === "custom" && (
                  <div className="flex items-center gap-2">
                    <input
                      type="date"
                      value={dateFrom}
                      onChange={(e) => {
                        setDateFrom(e.target.value);
                        setOrderPage(1);
                      }}
                      className="h-8 px-2.5 rounded-lg bg-[var(--surface-2)] border border-[var(--line)] text-xs text-[var(--text)] focus:outline-none focus:border-[#009fe3]"
                    />
                    <span className="text-xs text-[var(--text-3)]">→</span>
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
                  value={selectedViscosity}
                  onChange={(e) => {
                    setSelectedViscosity(e.target.value);
                    setOrderPage(1);
                  }}
                  className="h-8 px-2.5 rounded-lg bg-[var(--surface-2)] border border-[var(--line)] text-xs text-[var(--text)] focus:outline-none focus:border-[#009fe3]"
                >
                  <option value="ALL">Viscosidad: Todas</option>
                  {filterOptions.viscosities.map((v) => (
                    <option key={v} value={v}>
                      {v}
                    </option>
                  ))}
                </select>

                <select
                  value={selectedOilBrand}
                  onChange={(e) => {
                    setSelectedOilBrand(e.target.value);
                    setOrderPage(1);
                  }}
                  className="h-8 px-2.5 rounded-lg bg-[var(--surface-2)] border border-[var(--line)] text-xs text-[var(--text)] focus:outline-none focus:border-[#009fe3]"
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
                  className="h-8 px-2.5 rounded-lg bg-[var(--surface-2)] border border-[var(--line)] text-xs text-[var(--text)] focus:outline-none focus:border-[#009fe3]"
                >
                  <option value="ALL">Vehículo: Todos</option>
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
                  className="h-8 px-2.5 rounded-lg bg-[var(--surface-2)] border border-[var(--line)] text-xs text-[var(--text)] focus:outline-none focus:border-[#009fe3] max-w-[200px]"
                >
                  <option value="ALL">Cliente: Todos</option>
                  {filterOptions.clients.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>

                <label className="inline-flex items-center gap-1.5 text-xs text-[var(--text-2)] cursor-pointer select-none ml-1">
                  <input
                    type="checkbox"
                    checked={comparePrevious}
                    onChange={(e) => setComparePrevious(e.target.checked)}
                    className="accent-[#009fe3]"
                  />
                  <span>Comparar período anterior</span>
                </label>

                <label className="inline-flex items-center gap-1.5 text-xs text-[var(--text-2)] cursor-pointer select-none ml-1">
                  <input
                    type="checkbox"
                    checked={includeManual}
                    onChange={(e) => {
                      setIncludeManual(e.target.checked);
                      setOrderPage(1);
                    }}
                    className="accent-[#009fe3]"
                  />
                  <span>Incluir Cod = 0</span>
                </label>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Active Filter Chips */}
        {activeFilterChips.length > 0 && (
          <div className="flex flex-wrap items-center gap-1.5">
            {activeFilterChips.map((chip) => (
              <button
                key={chip.key}
                type="button"
                onClick={chip.clear}
                className="inline-flex items-center gap-1 text-[11px] font-medium px-2.5 py-0.5 rounded-full bg-[#009fe3]/10 text-[#009fe3] dark:text-[#38bdf8] hover:bg-[#009fe3]/18 transition-colors cursor-pointer"
              >
                <span>{chip.label}</span>
                <X className="w-3 h-3" />
              </button>
            ))}
            <button
              type="button"
              onClick={resetAllFilters}
              className="text-[11px] font-medium text-[var(--text-3)] hover:text-[var(--text)] ml-1 cursor-pointer"
            >
              Limpiar
            </button>
          </div>
        )}
      </motion.section>

      {/* ==================== 3. FOUR EDITORIAL KPI CARDS ==================== */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
        {/* KPI 1: Liters */}
        <motion.div
          {...subtleFade(0.05)}
          className="rounded-2xl bg-[var(--surface)] border border-[var(--line)] p-4 sm:p-5 flex flex-col justify-between gap-3"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-[var(--text-2)]">Consumo en OTs</span>
            <InfoTip text="Litros reales asignados a clientes/vehículos (excluye mermas de cuadratura, uso interno de maquinaria y devoluciones). Los bidones 4L se convierten automáticamente a litros." />
          </div>
          <div className="flex items-end justify-between gap-2">
            <div>
              <p className="text-2xl sm:text-[28px] font-semibold text-[var(--text)] tracking-tight tabular-nums leading-none">
                <AnimatedNumber value={periodComparison.currentLiters} decimals={1} />
                <span className="text-sm font-medium text-emerald-600 dark:text-emerald-400 ml-1">L</span>
              </p>
              <div className="mt-2">
                <DeltaPill delta={periodComparison.litersDeltaPct} label={periodComparison.comparisonLabel} />
              </div>
            </div>
            <MiniSparkline data={sparklines.liters} stroke="#10b981" />
          </div>
        </motion.div>

        {/* KPI 2: Cost & Sale */}
        <motion.div
          {...subtleFade(0.08)}
          className="rounded-2xl bg-[var(--surface)] border border-[var(--line)] p-4 sm:p-5 flex flex-col justify-between gap-3"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-[var(--text-2)]">Costo del aceite</span>
            <InfoTip text="Costo real de reposición del lubricante facturado en OTs (proveniente de gastos.csv 2026). Al visualizar solo 2025 no se muestran costos estimados." />
          </div>
          <div className="flex items-end justify-between gap-2">
            <div>
              {hasFinancialDataInWindow ? (
                <>
                  <p className="text-2xl sm:text-[28px] font-semibold text-[var(--text)] tracking-tight tabular-nums leading-none">
                    <AnimatedNumber value={periodComparison.currentCost} format="clp" decimals={0} />
                  </p>
                  <p className="text-[11px] text-[var(--text-2)] mt-2 tabular-nums">
                    Venta <span className="font-medium text-[var(--text)]">{fmtCLP(periodComparison.currentSale)}</span>
                  </p>
                </>
              ) : (
                <>
                  <p className="text-xl font-semibold text-[var(--text-3)] leading-none">Solo Kardex</p>
                  <p className="text-[11px] text-[var(--text-3)] mt-2">Sin gastos.csv en {selectedYear}</p>
                </>
              )}
            </div>
            {hasFinancialDataInWindow && <MiniSparkline data={sparklines.cost} stroke="#009fe3" />}
          </div>
        </motion.div>

        {/* KPI 3: Services & Vehicles */}
        <motion.div
          {...subtleFade(0.11)}
          className="rounded-2xl bg-[var(--surface)] border border-[var(--line)] p-4 sm:p-5 flex flex-col justify-between gap-3"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-[var(--text-2)]">Cambios de aceite</span>
            <InfoTip text="Cantidad de órdenes de trabajo con salida de lubricante y número de patentes únicas registradas en el rango filtrado." />
          </div>
          <div className="flex items-end justify-between gap-2">
            <div>
              <p className="text-2xl sm:text-[28px] font-semibold text-[var(--text)] tracking-tight tabular-nums leading-none">
                <AnimatedNumber value={periodComparison.currentOts} decimals={0} />
                <span className="text-sm font-medium text-[var(--text-2)] ml-1.5">OTs</span>
              </p>
              <div className="mt-2 flex items-center gap-2">
                {periodComparison.currentVehicles > 0 ? (
                  <span className="text-[11px] text-[var(--text-2)] tabular-nums">
                    {periodComparison.currentVehicles} vehículos
                  </span>
                ) : (
                  <DeltaPill delta={periodComparison.otsDeltaPct} label={periodComparison.comparisonLabel} />
                )}
              </div>
            </div>
            <MiniSparkline data={sparklines.ots} stroke="#64748b" />
          </div>
        </motion.div>

        {/* KPI 4: Average per Oil Change */}
        <motion.div
          {...subtleFade(0.14)}
          className="rounded-2xl bg-[var(--surface)] border border-[var(--line)] p-4 sm:p-5 flex flex-col justify-between gap-3"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-[var(--text-2)]">Promedio por servicio</span>
            <InfoTip text="Litros promedio cargados por orden de trabajo. Oscila habitualmente entre 4,2 L (autos compactos) y 7,0 L (camionetas diésel)." />
          </div>
          <div className="flex items-end justify-between gap-2">
            <div>
              <p className="text-2xl sm:text-[28px] font-semibold text-[var(--text)] tracking-tight tabular-nums leading-none">
                <AnimatedNumber value={periodComparison.currentAvgPerChange} decimals={2} />
                <span className="text-sm font-medium text-[var(--text-2)] ml-1">L</span>
              </p>
              <div className="mt-2">
                <DeltaPill delta={periodComparison.avgDeltaPct} label={periodComparison.comparisonLabel} />
              </div>
            </div>
            <MiniSparkline data={sparklines.avg} stroke="#059669" />
          </div>
        </motion.div>
      </section>

      {/* ==================== 3B. SLIM OPERATIONAL TELEMETRY STRIP (SEPARATED METRICS) ==================== */}
      <motion.section
        {...subtleFade(0.16)}
        className="rounded-2xl bg-[var(--surface)] border border-[var(--line)] px-4 py-3 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 divide-y sm:divide-y-0 sm:divide-x divide-[var(--line)]"
      >
        <div className="pt-1 sm:pt-0 sm:pr-3">
          <span className="text-[11px] text-[var(--text-3)] block">Aceite líder</span>
          <span className="text-xs font-semibold text-[var(--text)] truncate block mt-0.5">
            {operationalStrip.topOil
              ? `${operationalStrip.topOil.viscosity} · ${fmtNum(operationalStrip.topSharePct, 1)}%`
              : "—"}
          </span>
        </div>

        <div className="pt-1 sm:pt-0 sm:px-3">
          <span className="text-[11px] text-[var(--text-3)] block">Stock disponible</span>
          <span className="text-xs font-semibold text-[#009fe3] dark:text-[#38bdf8] tabular-nums block mt-0.5">
            {fmtNum(operationalStrip.positiveStockTotal, 1)} L
            {operationalStrip.negativeCount > 0 && (
              <span className="text-[var(--text-3)] font-normal"> · {operationalStrip.negativeCount} descuadres</span>
            )}
          </span>
        </div>

        <button
          type="button"
          onClick={() => jumpToAuditTab("stock_adjustment")}
          className="text-left pt-2 sm:pt-0 sm:px-3 hover:opacity-80 transition-opacity cursor-pointer"
        >
          <span className="text-[11px] text-[var(--text-3)] flex items-center gap-1">
            <span>Mermas / Cuadraturas</span>
            <InfoTip text="Rebajas manuales de bodega (cuadraturas, errores de arrastre). Se excluyen del consumo de OTs para mantener métricas limpias." />
          </span>
          <span className="text-xs font-semibold text-[var(--text)] tabular-nums block mt-0.5">
            {fmtNum(operationalStrip.adjustmentsL, 1)} L <span className="text-[10.5px] font-normal text-[var(--text-3)]">separados</span>
          </span>
        </button>

        <button
          type="button"
          onClick={() => jumpToAuditTab("internal_use")}
          className="text-left pt-2 sm:pt-0 sm:px-3 hover:opacity-80 transition-opacity cursor-pointer"
        >
          <span className="text-[11px] text-[var(--text-3)] flex items-center gap-1">
            <span>Uso interno taller</span>
            <InfoTip text="Aceite utilizado en equipos propios del taller (ej. relleno de elevadores). Separado del consumo facturado a clientes." />
          </span>
          <span className="text-xs font-semibold text-[var(--text)] tabular-nums block mt-0.5">
            {fmtNum(operationalStrip.internalL, 1)} L <span className="text-[10.5px] font-normal text-[var(--text-3)]">maquinaria</span>
          </span>
        </button>

        <button
          type="button"
          onClick={() => jumpToAuditTab("fugas")}
          className="text-left pt-2 sm:pt-0 sm:pl-3 hover:opacity-80 transition-opacity cursor-pointer col-span-2 sm:col-span-1"
        >
          <span className="text-[11px] text-[var(--text-3)] block">Salidas sin rebaje</span>
          <span
            className={`text-xs font-semibold tabular-nums block mt-0.5 ${
              operationalStrip.totalLeakage > 0
                ? "text-red-600 dark:text-red-400"
                : "text-emerald-600 dark:text-emerald-400"
            }`}
          >
            {operationalStrip.totalLeakage > 0 ? `${fmtNum(operationalStrip.totalLeakage, 1)} L por corregir` : "0 L · Al día"}
          </span>
        </button>
      </motion.section>

      {/* ==================== 4. MAIN CHARTS: CONSUMPTION EVOLUTION + DONUT ==================== */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Consumption Evolution (8 cols) */}
        <motion.div
          {...subtleFade(0.18)}
          className="lg:col-span-8 rounded-2xl bg-[var(--surface)] border border-[var(--line)] p-5 flex flex-col justify-between"
        >
          <div className="flex items-start justify-between gap-3 mb-4">
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-sm font-semibold text-[var(--text)]">Evolución del consumo</h2>
                <InfoTip text="Litros netos entregados en OTs (curva verde) frente al período equivalente anterior (línea punteada). Una disminución porcentual refleja menor volumen de servicios, no una alerta operativa." />
              </div>
              <p className="text-xs text-[var(--text-2)] mt-0.5">
                Litros en órdenes de trabajo · vista {granularity === "daily" ? "diaria" : granularity === "weekly" ? "semanal" : "mensual"}
              </p>
            </div>

            {selectedYear !== "ALL" && previousOrders.length > 0 && (
              <button
                type="button"
                onClick={() => setComparePrevious((v) => !v)}
                className={`text-[11px] font-medium px-2.5 py-1 rounded-md border transition-colors cursor-pointer print:hidden ${
                  comparePrevious
                    ? "bg-[#009fe3]/8 text-[#009fe3] border-[#009fe3]/25"
                    : "text-[var(--text-2)] border-[var(--line)] hover:text-[var(--text)]"
                }`}
              >
                {comparePrevious ? `Comparando ${comparisonLabel}` : "Comparar"}
              </button>
            )}
          </div>

          <div className="h-[270px] w-full">
            {evolutionData.length === 0 ? (
              <div className="h-full flex items-center justify-center text-xs text-[var(--text-3)]">
                Sin movimientos para el filtro seleccionado.
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart data={evolutionData} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                  <defs>
                    <linearGradient id="qmCleanGreenFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#10b981" stopOpacity={0.24} />
                      <stop offset="85%" stopColor="#10b981" stopOpacity={0.01} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#94a3b8" strokeOpacity={0.14} vertical={false} />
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
                    content={({ active, payload, label }) => {
                      if (!active || !payload?.length) return null;
                      const d = payload[0].payload;
                      return (
                        <div className="rounded-xl bg-[#0f172a] dark:bg-[#1e293b] text-white px-3.5 py-2.5 text-xs shadow-xl border border-white/10 space-y-1">
                          <div className="font-semibold text-slate-100 flex items-center justify-between gap-4">
                            <span>{label}</span>
                            <span className="text-[11px] font-normal text-slate-400">{d.ots} OTs</span>
                          </div>
                          <div className="flex items-center justify-between gap-4 tabular-nums">
                            <span className="text-emerald-400">Actual</span>
                            <span className="font-semibold">{fmtNum(d.liters, 1)} L</span>
                          </div>
                          {d.prevLiters !== null && (
                            <div className="flex items-center justify-between gap-4 tabular-nums text-slate-300">
                              <span>Período ant.</span>
                              <span>{fmtNum(d.prevLiters, 1)} L</span>
                            </div>
                          )}
                          {d.cost > 0 && (
                            <div className="pt-1 border-t border-white/10 flex items-center justify-between gap-4 text-[11px] text-slate-300 tabular-nums">
                              <span>Costo</span>
                              <span>{fmtCLP(d.cost)}</span>
                            </div>
                          )}
                        </div>
                      );
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="liters"
                    name="Consumo actual"
                    stroke="#10b981"
                    strokeWidth={2.25}
                    fill="url(#qmCleanGreenFill)"
                    dot={false}
                    activeDot={{ r: 5, fill: "#10b981", stroke: "#ffffff", strokeWidth: 2 }}
                    animationDuration={prefersReduced ? 0 : 600}
                  />
                  {comparePrevious && selectedYear !== "ALL" && previousOrders.length > 0 && (
                    <Line
                      type="monotone"
                      dataKey="prevLiters"
                      name="Período anterior"
                      stroke="#94a3b8"
                      strokeWidth={1.75}
                      strokeDasharray="4 4"
                      dot={false}
                      connectNulls
                      animationDuration={prefersReduced ? 0 : 600}
                    />
                  )}
                </ComposedChart>
              </ResponsiveContainer>
            )}
          </div>
        </motion.div>

        {/* Distribution Donut (4 cols) */}
        <motion.div
          {...subtleFade(0.2)}
          className="lg:col-span-4 rounded-2xl bg-[var(--surface)] border border-[var(--line)] p-5 flex flex-col justify-between"
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              <h2 className="text-sm font-semibold text-[var(--text)]">Distribución</h2>
              <InfoTip text="Participación por aceite, viscosidad, marca o costo. Haz clic en cualquier segmento o elemento de la leyenda para filtrar todo el tablero." />
            </div>
            <div className="inline-flex p-0.5 rounded-lg bg-[var(--surface-2)] border border-[var(--line)] print:hidden">
              {(
                [
                  { id: "oil", label: "Aceite" },
                  { id: "viscosity", label: "SAE" },
                  { id: "brand", label: "Marca" },
                  { id: "cost", label: "Costo" },
                ] as const
              ).map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setDonutMode(m.id)}
                  className={`px-2 py-0.5 rounded-md text-[11px] font-medium transition-colors cursor-pointer ${
                    donutMode === m.id
                      ? "bg-[var(--surface)] text-[var(--text)] shadow-2xs"
                      : "text-[var(--text-2)] hover:text-[var(--text)]"
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>
          </div>

          <div className="relative h-[196px] w-full my-1">
            {donutData.list.length === 0 ? (
              <div className="h-full flex items-center justify-center text-xs text-[var(--text-3)]">
                {donutMode === "cost" && !hasFinancialDataInWindow
                  ? "Sin datos de costo para este año."
                  : "Sin datos disponibles."}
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
                      innerRadius={60}
                      outerRadius={84}
                      paddingAngle={2.5}
                      onClick={(_entry, index) => {
                        const item = donutData.list[index];
                        if (item) handleDonutClick(item.filterValue);
                      }}
                      animationDuration={prefersReduced ? 0 : 550}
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
                            strokeWidth={isHighlighted ? 2.5 : 0}
                          />
                        );
                      })}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        borderRadius: "10px",
                        border: "1px solid var(--line)",
                        backgroundColor: "var(--surface)",
                        color: "var(--text)",
                        fontSize: "12px",
                      }}
                      formatter={(val) => [
                        donutMode === "cost" ? fmtCLP(Number(val) || 0) : `${fmtNum(Number(val) || 0, 1)} L`,
                        donutMode === "cost" ? "Costo" : "Volumen",
                      ]}
                    />
                  </PieChart>
                </ResponsiveContainer>

                <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center px-4">
                  <span className="text-[10px] text-[var(--text-3)]">
                    {donutMode === "cost" ? "Costo total" : "Total"}
                  </span>
                  <span className="text-base font-semibold text-[var(--text)] tabular-nums">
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

          <div className="space-y-1 pt-2 border-t border-[var(--line)] max-h-[86px] overflow-y-auto">
            {donutData.list.slice(0, 5).map((item, idx) => {
              const pct = donutData.total > 0 ? Math.round((item.value / donutData.total) * 1000) / 10 : 0;
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => handleDonutClick(item.filterValue)}
                  className="w-full flex items-center justify-between gap-2 text-[11px] px-1.5 py-0.5 rounded-md hover:bg-[var(--surface-2)] transition-colors cursor-pointer text-left"
                >
                  <span className="flex items-center gap-2 min-w-0">
                    <span
                      className="w-2 h-2 rounded-full shrink-0"
                      style={{ backgroundColor: DONUT_COLORS[idx % DONUT_COLORS.length] }}
                    />
                    <span className="truncate text-[var(--text-2)]" title={item.label}>
                      {item.shortLabel}
                    </span>
                  </span>
                  <span className="font-medium text-[var(--text)] tabular-nums shrink-0">
                    {fmtNum(pct, 1)}%
                  </span>
                </button>
              );
            })}
          </div>
        </motion.div>
      </section>

      {/* ==================== 5. LIQUID OIL BARREL GAUGES ==================== */}
      <motion.section {...subtleFade(0.22)} className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <h2 className="text-sm font-semibold text-[var(--text)]">
              Nivel de barriles y depósitos
            </h2>
            <InfoTip text="Nivel real en bodega por código. El porcentaje se muestra solo en barriles con capacidad definida (208 L). Los saldos negativos del sistema se muestran como 0 L con aviso de descuadre." />
          </div>

          {selectedOilCode === "ALL" && secondaryOils.length > 0 && primaryBarrelOils.length > 0 && (
            <button
              type="button"
              onClick={() => setShowSecondaryOils((v) => !v)}
              className="inline-flex items-center gap-1 text-xs font-medium text-[var(--text-2)] hover:text-[#009fe3] transition-colors cursor-pointer print:hidden"
            >
              <span>
                {showSecondaryOils
                  ? "Mostrar solo barriles 208L"
                  : `Ver transmisión y bidones (${secondaryOils.length})`}
              </span>
              {showSecondaryOils ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
            </button>
          )}
        </div>

        <div
          className={`grid grid-cols-1 gap-3.5 ${
            displayedOils.length <= 2 ? "md:grid-cols-2" : "md:grid-cols-2 xl:grid-cols-3"
          }`}
        >
          {displayedOils.map((oil, idx) => {
            const stockVal = oil.stockDisplay ?? oil.stockActual;
            const realCap = oil.isBarrel208
              ? oil.lastRestockQty > 0
                ? oil.lastRestockQty
                : 208
              : oil.hasRestockInPeriod && oil.lastRestockQty > 0
              ? oil.lastRestockQty
              : null;

            const justLoaded = oil.isBarrel208 && oil.kardexNetSinceRestock === 0 && oil.prevBarrelSummary;

            return (
              <LiquidOilGauge
                key={oil.code}
                label={oil.cleanName}
                code={oil.code}
                remainingLiters={stockVal}
                capacityLiters={realCap}
                consumedLiters={
                  justLoaded && oil.prevBarrelSummary
                    ? oil.prevBarrelSummary.consumedNet
                    : scope === "since_restock"
                    ? oil.kardexNetSinceRestock || oil.otsExactQtySinceRestock
                    : oil.otsExactQtyFull || oil.kardexNetFull
                }
                consumedLabel={
                  justLoaded
                    ? "Barril ant."
                    : scope === "since_restock"
                    ? "Desde carga"
                    : "Histórico OTs"
                }
                lastRestockDate={oil.lastRestockDate}
                lastRestockInvoice={oil.lastRestockInvoice}
                dailyRate={oil.dailyRateSinceRestock}
                estimatedDaysLeft={oil.estimatedDaysLeft}
                leakageLiters={oil.fugasLitrosNoRebajados}
                stockNote={oil.stockNote}
                prevBarrelNote={
                  justLoaded && oil.prevBarrelSummary
                    ? `Nuevo hoy · ant. ${fmtNum(oil.prevBarrelSummary.consumedNet, 1)} L (${oil.prevBarrelSummary.days}d)`
                    : null
                }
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

      {/* ==================== 6. SECONDARY ANALYTICS: VEHICLE RANKING + BARREL CYCLES ==================== */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Vehicle Brand Ranking (6 cols) */}
        <motion.div
          {...subtleFade(0.24)}
          className="lg:col-span-6 rounded-2xl bg-[var(--surface)] border border-[var(--line)] p-5"
        >
          <div className="flex items-center justify-between gap-2 mb-4">
            <div className="flex items-center gap-1.5">
              <h2 className="text-sm font-semibold text-[var(--text)]">Consumo por marca de vehículo</h2>
              <InfoTip text="Ranking de marcas atendidas según gastos.csv. Haz clic en cualquier barra para filtrar el tablero por esa marca." />
            </div>
            <div className="inline-flex p-0.5 rounded-lg bg-[var(--surface-2)] border border-[var(--line)] print:hidden">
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
                  className={`px-2 py-0.5 rounded-md text-[11px] font-medium transition-colors cursor-pointer ${
                    rankingMetric === m.id
                      ? "bg-[var(--surface)] text-[var(--text)] shadow-2xs"
                      : "text-[var(--text-2)] hover:text-[var(--text)]"
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>
          </div>

          <div className="h-[250px] w-full">
            {vehicleRanking.length === 0 ? (
              <div className="h-full flex items-center justify-center text-xs text-[var(--text-3)] text-center px-6">
                El detalle por marca de vehículo está disponible para los períodos cubiertos por gastos.csv (2026).
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={vehicleRanking}
                  layout="vertical"
                  margin={{ top: 2, right: 48, left: 4, bottom: 2 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#94a3b8" strokeOpacity={0.14} horizontal={false} />
                  <XAxis type="number" hide />
                  <YAxis
                    type="category"
                    dataKey="brand"
                    width={92}
                    tick={{ fontSize: 11, fill: "#64748b", fontWeight: 500 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    cursor={{ fill: "rgba(0, 159, 227, 0.05)" }}
                    contentStyle={{
                      borderRadius: "10px",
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
                    radius={[0, 8, 8, 0]}
                    barSize={18}
                    animationDuration={prefersReduced ? 0 : 550}
                    className="cursor-pointer"
                    onClick={(_entry, index) => {
                      const item = vehicleRanking[index];
                      if (item?.brand) {
                        setSelectedVehicleBrand((prev) => (prev === item.brand ? "ALL" : item.brand));
                        setOrderPage(1);
                      }
                    }}
                  >
                    {vehicleRanking.map((row) => (
                      <Cell
                        key={row.brand}
                        fill={selectedVehicleBrand === row.brand ? "#009fe3" : "#10b981"}
                      />
                    ))}
                    <LabelList
                      dataKey="displayVal"
                      position="right"
                      style={{ fontSize: 11, fontWeight: 500, fill: "#64748b" }}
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

        {/* Barrel Cycles & Cost vs Sale (6 cols) */}
        <motion.div
          {...subtleFade(0.26)}
          className="lg:col-span-6 rounded-2xl bg-[var(--surface)] border border-[var(--line)] p-5"
        >
          <div className="flex items-center justify-between gap-2 mb-4">
            <div className="flex items-center gap-1.5">
              <h2 className="text-sm font-semibold text-[var(--text)]">
                {comparisonPanelTab === "cycles"
                  ? `Rendimiento por barril (${selectedOilCode === "ALL" ? "105828" : selectedOilCode})`
                  : `Costo vs venta (${pricingOil?.code || "Aceite"})`}
              </h2>
              <InfoTip
                text={
                  comparisonPanelTab === "cycles"
                    ? "Consumo neto de OTs por cada tambor de 208 L (sin mermas ni uso interno). Pasa el cursor sobre cada barra para ver cuadraturas y días de duración."
                    : "Evolución mensual del costo de compra (celeste) frente al precio de venta por litro (verde)."
                }
              />
            </div>

            <div className="inline-flex p-0.5 rounded-lg bg-[var(--surface-2)] border border-[var(--line)] print:hidden">
              <button
                type="button"
                onClick={() => setComparisonPanelTab("cycles")}
                className={`px-2.5 py-0.5 rounded-md text-[11px] font-medium transition-colors cursor-pointer ${
                  comparisonPanelTab === "cycles"
                    ? "bg-[var(--surface)] text-[var(--text)] shadow-2xs"
                    : "text-[var(--text-2)] hover:text-[var(--text)]"
                }`}
              >
                Ciclos 208L
              </button>
              <button
                type="button"
                onClick={() => setComparisonPanelTab("pricing")}
                className={`px-2.5 py-0.5 rounded-md text-[11px] font-medium transition-colors cursor-pointer ${
                  comparisonPanelTab === "pricing"
                    ? "bg-[var(--surface)] text-[var(--text)] shadow-2xs"
                    : "text-[var(--text-2)] hover:text-[var(--text)]"
                }`}
              >
                Costo vs Venta
              </button>
            </div>
          </div>

          <div className="h-[250px] w-full">
            {comparisonPanelTab === "cycles" ? (
              visibleCycles.length === 0 ? (
                <div className="h-full flex items-center justify-center text-xs text-[var(--text-3)]">
                  Sin ciclos de barril 208L para este filtro.
                </div>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={visibleCycles.map((c) => ({
                      label: `#${c.cycleNumber} (${c.startDate.slice(0, 5)})`,
                      consumed: c.consumedNet,
                      adjustments: c.adjustmentsLiters || 0,
                      internalUse: c.internalUseLiters || 0,
                      days: c.days,
                      rate: c.dailyRate,
                      invoice: c.invoice,
                      isCurrent: c.isCurrent,
                      startDate: c.startDate,
                      endDate: c.endDate,
                    }))}
                    margin={{ top: 12, right: 8, left: -16, bottom: 0 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="#94a3b8" strokeOpacity={0.14} vertical={false} />
                    <XAxis dataKey="label" tick={{ fontSize: 10.5, fill: "#64748b" }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fontSize: 11, fill: "#64748b" }} axisLine={false} tickLine={false} unit="L" domain={[0, 240]} />
                    <ReferenceLine
                      y={208}
                      stroke="#009fe3"
                      strokeDasharray="4 4"
                      label={{ value: "208 L", position: "insideTopRight", fill: "#009fe3", fontSize: 10, fontWeight: 600 }}
                    />
                    <Tooltip
                      content={({ active, payload }) => {
                        if (!active || !payload?.length) return null;
                        const p = payload[0].payload;
                        return (
                          <div className="rounded-xl bg-[#0f172a] dark:bg-[#1e293b] text-white px-3.5 py-2.5 text-xs shadow-xl border border-white/10 space-y-1">
                            <div className="font-semibold text-slate-100">
                              Ciclo {p.label} · Fac. {p.invoice}
                            </div>
                            <div className="text-[11px] text-slate-400">
                              {p.startDate} → {p.endDate} ({p.days} días · {p.rate} L/día)
                            </div>
                            <div className="flex justify-between gap-4 pt-1 tabular-nums">
                              <span className="text-emerald-400">Consumo OTs</span>
                              <span className="font-semibold">{fmtNum(p.consumed, 1)} L</span>
                            </div>
                            {p.adjustments > 0 && (
                              <div className="flex justify-between gap-4 tabular-nums text-red-300">
                                <span>Merma / Cuadratura</span>
                                <span>{fmtNum(p.adjustments, 1)} L</span>
                              </div>
                            )}
                            {p.internalUse > 0 && (
                              <div className="flex justify-between gap-4 tabular-nums text-[#38bdf8]">
                                <span>Uso interno taller</span>
                                <span>{fmtNum(p.internalUse, 1)} L</span>
                              </div>
                            )}
                          </div>
                        );
                      }}
                    />
                    <Bar dataKey="consumed" radius={[7, 7, 0, 0]} maxBarSize={36} animationDuration={prefersReduced ? 0 : 550}>
                      {visibleCycles.map((c, idx) => (
                        <Cell key={idx} fill={c.isCurrent ? "#009fe3" : "#10b981"} fillOpacity={c.isCurrent ? 0.95 : 0.85} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              )
            ) : pricingSeries.length === 0 ? (
              <div className="h-full flex items-center justify-center text-xs text-[var(--text-3)]">
                Sin historial de precios unitarios para este aceite.
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={pricingSeries} margin={{ top: 8, right: 8, left: -4, bottom: 0 }}>
                  <defs>
                    <linearGradient id="qmPricingSaleClean" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10b981" stopOpacity={0.22} />
                      <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="qmPricingCostClean" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#009fe3" stopOpacity={0.2} />
                      <stop offset="95%" stopColor="#009fe3" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#94a3b8" strokeOpacity={0.14} vertical={false} />
                  <XAxis dataKey="monthLabel" tick={{ fontSize: 11, fill: "#64748b" }} axisLine={false} tickLine={false} />
                  <YAxis
                    tick={{ fontSize: 11, fill: "#64748b" }}
                    axisLine={false}
                    tickLine={false}
                    tickFormatter={(v) => `$${(Number(v) / 1000).toFixed(0)}k`}
                  />
                  <Tooltip
                    contentStyle={{
                      borderRadius: "10px",
                      border: "1px solid var(--line)",
                      backgroundColor: "var(--surface)",
                      color: "var(--text)",
                      fontSize: "12px",
                    }}
                    formatter={(val, name) => [fmtCLP(Number(val) || 0), name]}
                  />
                  <Area type="monotone" dataKey="avgUnitSale" name="Venta / L" stroke="#10b981" strokeWidth={2} fill="url(#qmPricingSaleClean)" animationDuration={prefersReduced ? 0 : 550} />
                  <Area type="monotone" dataKey="avgUnitCost" name="Costo / L" stroke="#009fe3" strokeWidth={2} fill="url(#qmPricingCostClean)" animationDuration={prefersReduced ? 0 : 550} />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </div>
        </motion.div>
      </section>

      {/* ==================== 7. SEPARATED MERMAS, INTERNAL USE & AUDIT ==================== */}
      <motion.section
        ref={auditSectionRef}
        {...subtleFade(0.28)}
        className="rounded-2xl bg-[var(--surface)] border border-[var(--line)] p-5"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
          <div className="flex items-center gap-2">
            <h2 className="text-sm font-semibold text-[var(--text)]">
              Control de mermas, uso interno y auditoría
            </h2>
            <InfoTip text="Movimientos separados del consumo comercial de clientes: cuadraturas de inventario, uso en elevadores del taller, OTs sin rebaje de bodega y descuadres de stock." />
          </div>

          <div className="flex flex-wrap gap-1 print:hidden">
            {(
              [
                { id: "stock_adjustment", label: "Mermas / Cuadraturas" },
                { id: "internal_use", label: "Uso interno" },
                { id: "fugas", label: "Fugas / Cod=0" },
                { id: "negative_stock", label: "Descuadres" },
                { id: "ALL", label: "Todos" },
              ] as const
            ).map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setAuditTab(t.id)}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-medium transition-colors cursor-pointer ${
                  auditTab === t.id
                    ? "bg-[#2d3139] text-white dark:bg-[#009fe3]"
                    : "text-[var(--text-2)] hover:bg-[var(--surface-2)]"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>

        {visibleAuditIssues.length === 0 ? (
          <div className="py-6 text-center text-xs text-[var(--text-3)]">
            Sin registros en esta categoría para el filtro activo.
          </div>
        ) : (
          <div className="divide-y divide-[var(--line)] max-h-[260px] overflow-y-auto">
            {visibleAuditIssues.map((issue) => (
              <div
                key={issue.id}
                className="py-2.5 flex items-start justify-between gap-4 text-xs hover:bg-[var(--surface-2)]/50 px-2 rounded-lg transition-colors"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span
                      className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                        issue.severity === "critical"
                          ? "bg-red-500"
                          : issue.type === "internal_use"
                          ? "bg-[#009fe3]"
                          : "bg-slate-400"
                      }`}
                    />
                    <span className="font-medium text-[var(--text)]">{issue.title}</span>
                  </div>
                  <p className="text-[11px] text-[var(--text-2)] mt-0.5 pl-3.5 leading-relaxed">
                    {issue.detail}
                  </p>
                </div>
                {issue.impactLiters !== undefined && issue.impactLiters > 0 && (
                  <span
                    className={`text-[11px] font-medium tabular-nums shrink-0 ${
                      issue.severity === "critical"
                        ? "text-red-600 dark:text-red-400"
                        : "text-[var(--text-2)]"
                    }`}
                  >
                    {fmtNum(issue.impactLiters, 1)} L
                  </span>
                )}
              </div>
            ))}
          </div>
        )}
      </motion.section>

      {/* ==================== 8. CLEAN SORTABLE RECORDS TABLE ==================== */}
      <motion.section
        {...subtleFade(0.3)}
        className="rounded-2xl bg-[var(--surface)] border border-[var(--line)] p-5"
      >
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 mb-4">
          <div className="flex items-center gap-2">
            <h2 className="text-sm font-semibold text-[var(--text)]">
              Detalle de salidas ({processedOrders.length})
            </h2>
            <InfoTip text="Respaldo de cada orden de trabajo considerada en los gráficos. Los registros de 2025 provienen del Kardex histórico (sin detalle de cliente/costo hasta cargar gastos 2025)." />
          </div>

          <div className="flex flex-wrap items-center gap-2 print:hidden">
            <div className="relative flex-1 sm:flex-initial sm:w-60">
              <Search className="w-3.5 h-3.5 text-[var(--text-3)] absolute left-2.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={orderSearch}
                onChange={(e) => {
                  setOrderSearch(e.target.value);
                  setOrderPage(1);
                }}
                placeholder="Buscar OT, patente, aceite..."
                className="w-full h-8 pl-8 pr-3 rounded-lg bg-[var(--surface-2)] border border-[var(--line)] text-xs text-[var(--text)] focus:outline-none focus:border-[#009fe3]"
              />
            </div>

            <select
              value={pageSize}
              onChange={(e) => {
                setPageSize(Number(e.target.value));
                setOrderPage(1);
              }}
              aria-label="Registros por página"
              className="h-8 px-2.5 rounded-lg bg-[var(--surface-2)] border border-[var(--line)] text-xs text-[var(--text)] focus:outline-none focus:border-[#009fe3]"
            >
              {[10, 25, 50, 100].map((n) => (
                <option key={n} value={n}>
                  {n} filas
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Mobile Cards */}
        <div className="md:hidden divide-y divide-[var(--line)]">
          {paginatedOrders.map((o) => (
            <div key={o.id} className="py-3 space-y-1 text-xs">
              <div className="flex items-center justify-between">
                <span className="font-medium text-[var(--text)]">
                  OT #{o.folio} · <span className="text-[var(--text-2)] font-normal">{o.date}</span>
                </span>
                <span className="font-semibold text-emerald-600 dark:text-emerald-400 tabular-nums">
                  {fmtNum(o.exactQty, 2)} L
                </span>
              </div>
              <p className="text-[var(--text)] truncate">{o.cleanName}</p>
              <div className="flex items-center justify-between text-[11px] text-[var(--text-2)]">
                <span>{o.brand ? `${o.brand} ${o.model} · ${o.plate}` : "Kardex histórico"}</span>
                {o.hasFinancials && <span className="tabular-nums font-medium">{fmtCLP(o.totalSale)}</span>}
              </div>
            </div>
          ))}
        </div>

        {/* Desktop Minimal Table */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="text-[11px] text-[var(--text-3)] font-medium border-b border-[var(--line)]">
              <tr>
                <th className="py-2.5 pr-3">
                  <button type="button" onClick={() => handleSort("date")} className="inline-flex items-center gap-1 hover:text-[var(--text)] cursor-pointer">
                    <span>OT / Fecha</span>
                    <SortIcon col="date" />
                  </button>
                </th>
                <th className="py-2.5 px-3">
                  <button type="button" onClick={() => handleSort("vehicle")} className="inline-flex items-center gap-1 hover:text-[var(--text)] cursor-pointer">
                    <span>Vehículo</span>
                    <SortIcon col="vehicle" />
                  </button>
                </th>
                <th className="py-2.5 px-3">
                  <button type="button" onClick={() => handleSort("oil")} className="inline-flex items-center gap-1 hover:text-[var(--text)] cursor-pointer">
                    <span>Aceite</span>
                    <SortIcon col="oil" />
                  </button>
                </th>
                <th className="py-2.5 px-3 text-right">
                  <button type="button" onClick={() => handleSort("qty")} className="inline-flex items-center gap-1 hover:text-[var(--text)] cursor-pointer ml-auto">
                    <span>Litros</span>
                    <SortIcon col="qty" />
                  </button>
                </th>
                <th className="py-2.5 px-3 text-right">
                  <button type="button" onClick={() => handleSort("cost")} className="inline-flex items-center gap-1 hover:text-[var(--text)] cursor-pointer ml-auto">
                    <span>Costo</span>
                    <SortIcon col="cost" />
                  </button>
                </th>
                <th className="py-2.5 px-3 text-right">
                  <button type="button" onClick={() => handleSort("sale")} className="inline-flex items-center gap-1 hover:text-[var(--text)] cursor-pointer ml-auto">
                    <span>Venta</span>
                    <SortIcon col="sale" />
                  </button>
                </th>
                <th className="py-2.5 pl-3 text-right">Estado</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--line)]">
              {paginatedOrders.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-xs text-[var(--text-3)]">
                    No se encontraron registros con los filtros actuales.
                  </td>
                </tr>
              ) : (
                paginatedOrders.map((o) => (
                  <tr key={o.id} className="hover:bg-[var(--surface-2)]/60 transition-colors">
                    <td className="py-2.5 pr-3 whitespace-nowrap">
                      <span className="font-medium text-[var(--text)] tabular-nums">#{o.folio}</span>
                      <span className="block text-[10.5px] text-[var(--text-3)] tabular-nums">{o.date}</span>
                    </td>
                    <td className="py-2.5 px-3">
                      {o.brand ? (
                        <>
                          <span className="text-[var(--text)]">
                            {o.brand} {o.model}
                          </span>
                          <span className="block text-[10.5px] text-[var(--text-3)] font-mono">{o.plate || "—"}</span>
                        </>
                      ) : (
                        <span className="text-[11px] text-[var(--text-3)]">Kardex histórico</span>
                      )}
                    </td>
                    <td className="py-2.5 px-3 max-w-[260px]">
                      <span className="text-[var(--text)] block truncate" title={o.rawName}>
                        {o.cleanName}
                      </span>
                      <span className="text-[10.5px] text-[var(--text-3)]">
                        <span className="font-mono">{o.code}</span> · {o.viscosity}
                        {o.unitMultiplier > 1 && ` · bidón ${o.unitMultiplier}L`}
                      </span>
                    </td>
                    <td className="py-2.5 px-3 text-right whitespace-nowrap tabular-nums">
                      <span className="font-semibold text-emerald-600 dark:text-emerald-400">
                        {fmtNum(o.exactQty, 2)} L
                      </span>
                    </td>
                    <td className="py-2.5 px-3 text-right whitespace-nowrap text-[var(--text-2)] tabular-nums">
                      {o.hasFinancials ? fmtCLP(o.totalCost) : "—"}
                    </td>
                    <td className="py-2.5 px-3 text-right whitespace-nowrap font-medium text-[var(--text)] tabular-nums">
                      {o.hasFinancials ? fmtCLP(o.totalSale) : "—"}
                    </td>
                    <td className="py-2.5 pl-3 text-right whitespace-nowrap">
                      {o.isManual ? (
                        <span className="text-[10.5px] font-medium text-red-600 dark:text-red-400">Cod = 0</span>
                      ) : o.rebajado !== "SI" ? (
                        <span className="text-[10.5px] font-medium text-red-600 dark:text-red-400">Sin rebaje</span>
                      ) : o.source === "kardex_only" ? (
                        <span className="text-[10.5px] text-[var(--text-3)]">Kardex</span>
                      ) : (
                        <span className="text-[10.5px] text-emerald-600 dark:text-emerald-400">OK</span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Clean Pagination Footer */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-4 mt-2 border-t border-[var(--line)] text-xs text-[var(--text-2)] print:hidden">
          <span className="tabular-nums">
            {processedOrders.length === 0 ? 0 : (safeOrderPage - 1) * pageSize + 1}–
            {Math.min(safeOrderPage * pageSize, processedOrders.length)} de {processedOrders.length}
          </span>
          {totalOrderPages > 1 && (
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                disabled={safeOrderPage <= 1}
                onClick={() => setOrderPage((p) => Math.max(1, p - 1))}
                className="px-2.5 py-1 rounded-md border border-[var(--line)] hover:border-[var(--line-strong)] disabled:opacity-35 cursor-pointer"
              >
                Anterior
              </button>
              <span className="px-2 tabular-nums text-[var(--text-3)]">
                {safeOrderPage} / {totalOrderPages}
              </span>
              <button
                type="button"
                disabled={safeOrderPage >= totalOrderPages}
                onClick={() => setOrderPage((p) => Math.min(totalOrderPages, p + 1))}
                className="px-2.5 py-1 rounded-md border border-[var(--line)] hover:border-[var(--line-strong)] disabled:opacity-35 cursor-pointer"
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
