"use client";

import { useState, useMemo, useRef, useEffect } from "react";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import {
  ResponsiveContainer,
  ComposedChart,
  BarChart,
  Bar,
  Line,
  AreaChart,
  Area,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine,
} from "recharts";
import {
  Upload,
  Download,
  Printer,
  Droplets,
  AlertTriangle,
  CheckCircle2,
  FileSpreadsheet,
  Search,
  RotateCcw,
  ShieldAlert,
  TrendingUp,
  Gauge,
  DollarSign,
  SlidersHorizontal,
  Info,
  Sparkles,
  Calendar,
} from "lucide-react";
import {
  type OilAnalyticsReport,
  type RawCsvTable,
  type CsvKind,
  parseSemicolonCsvText,
  detectCsvKind,
  buildOilAnalyticsReport,
  exportOilReportToExcel,
  createDemoOilReport,
} from "@/lib/oilAnalytics";

const STORAGE_KEY = "qm_gerencia_oil_report_v1";

const PIE_COLORS = [
  "#009fe3", // QM Celeste
  "#2d3139", // QM Grafito
  "#10b981", // Emerald
  "#f59e0b", // Amber
  "#6366f1", // Indigo
  "#0284c7", // Sky
  "#64748b", // Slate
];

function fmtCLP(val: number): string {
  return `$${Math.round(val).toLocaleString("es-CL")}`;
}

function fmtNum(val: number, decimals = 1): string {
  return val.toLocaleString("es-CL", {
    minimumFractionDigits: 0,
    maximumFractionDigits: decimals,
  });
}

function SectionCaption({ text }: { text: string }) {
  return (
    <p className="text-xs text-[#64748b] dark:text-[#94a3b8] leading-relaxed flex items-start gap-1.5 mt-1">
      <Info className="w-3.5 h-3.5 text-[#009fe3] shrink-0 mt-0.5" />
      <span>{text}</span>
    </p>
  );
}

export function AdminOilReports() {
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Raw uploaded CSV tables kept in memory for incremental uploads (user can drop 1 or 3 at a time)
  const [loadedRaw, setLoadedRaw] = useState<{
    productos?: { fileName: string; table: RawCsvTable };
    movimientos?: { fileName: string; table: RawCsvTable };
    gastos?: { fileName: string; table: RawCsvTable };
  }>({});

  const [report, setReport] = useState<OilAnalyticsReport>(() => createDemoOilReport());
  const [uploadNotice, setUploadNotice] = useState<string | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  // Interactive filters
  const [scope, setScope] = useState<"since_restock" | "full_period">("since_restock");
  const [selectedOilCode, setSelectedOilCode] = useState<string>("ALL");
  const [categoryFilter, setCategoryFilter] = useState<
    "ALL" | "motor_barril" | "motor_bidon" | "transmision"
  >("ALL");
  const [includeManual, setIncludeManual] = useState<boolean>(true);
  const [auditTab, setAuditTab] = useState<
    "ALL" | "manual_typo" | "not_deducted" | "rounding_bug" | "negative_stock"
  >("ALL");
  const [orderSearch, setOrderSearch] = useState("");
  const [orderPage, setOrderPage] = useState(1);
  const PAGE_SIZE = 12;

  // Restore saved processed report from localStorage (client-only, zero server/repo exposure)
  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as OilAnalyticsReport;
        if (parsed && Array.isArray(parsed.oils) && !parsed.isDemo) {
          setReport(parsed);
        }
      }
    } catch {
      // Ignore storage errors
    }
  }, []);

  const handleFiles = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setUploadError(null);
    setUploadNotice(null);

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
          recognized.push(`Kardex Movimientos (${file.name})`);
        } else if (kind === "gastos") {
          nextRaw.gastos = { fileName: file.name, table };
          recognized.push(`Detalle OTs / Gastos (${file.name})`);
        } else {
          unknownFiles.push(file.name);
        }
      } catch {
        unknownFiles.push(file.name);
      }
    }

    if (unknownFiles.length > 0 && recognized.length === 0) {
      setUploadError(
        `No se reconoció el formato de Gestión Taller en: ${unknownFiles.join(", ")}. Asegúrate de subir productos.csv, movimientos.csv o gastos.csv.`
      );
      return;
    }

    setLoadedRaw(nextRaw);
    const built = buildOilAnalyticsReport(nextRaw);
    setReport(built);
    setSelectedOilCode("ALL");
    setCategoryFilter("ALL");
    setOrderPage(1);

    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(built));
    } catch {
      // Ignore quota exceeded
    }

    const msg = `Cargado: ${recognized.join(" · ")}.`;
    setUploadNotice(
      unknownFiles.length > 0 ? `${msg} (Ignorado formato no reconocido: ${unknownFiles.join(", ")})` : msg
    );
  };

  const handleResetDemo = () => {
    setLoadedRaw({});
    setReport(createDemoOilReport());
    setSelectedOilCode("ALL");
    setCategoryFilter("ALL");
    setUploadNotice(null);
    setUploadError(null);
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore
    }
  };

  // Filtered oils list
  const filteredOils = useMemo(() => {
    return report.oils.filter((o) => {
      if (selectedOilCode !== "ALL" && o.code !== selectedOilCode) return false;
      if (categoryFilter !== "ALL" && o.category !== categoryFilter) return false;
      return true;
    });
  }, [report.oils, selectedOilCode, categoryFilter]);

  const activeOilCodesSet = useMemo(() => new Set(filteredOils.map((o) => o.code)), [filteredOils]);

  // Filtered orders according to scope, oil, category & manual toggle
  const filteredOrders = useMemo(() => {
    return report.orders.filter((o) => {
      if (o.isManual) {
        if (!includeManual) return false;
        if (selectedOilCode !== "ALL" && o.suspectedTargetCode !== selectedOilCode) return false;
        return true;
      }
      if (!activeOilCodesSet.has(o.code)) return false;
      if (scope === "since_restock" && !o.inSinceLastRestock) return false;
      return true;
    });
  }, [report.orders, activeOilCodesSet, scope, includeManual, selectedOilCode]);

  // KPIs dynamically reactive to filters
  const kpis = useMemo(() => {
    const litersFromOils = filteredOils.reduce((sum, o) => {
      const val =
        scope === "since_restock"
          ? o.kardexNetSinceRestock || o.otsExactQtySinceRestock
          : o.otsExactQtyFull || o.kardexNetFull;
      return sum + val;
    }, 0);

    const manualOrdersInScope = filteredOrders.filter((o) => o.isManual);
    const manualLiters = includeManual
      ? manualOrdersInScope.reduce((s, o) => s + o.exactQty, 0)
      : 0;

    const totalCost =
      filteredOils.reduce(
        (s, o) => s + (scope === "since_restock" ? o.costSinceRestock : o.costFull),
        0
      ) + (includeManual ? manualOrdersInScope.reduce((s, o) => s + o.totalCost, 0) : 0);

    const totalSale =
      filteredOils.reduce(
        (s, o) => s + (scope === "since_restock" ? o.saleSinceRestock : o.saleFull),
        0
      ) + (includeManual ? manualOrdersInScope.reduce((s, o) => s + o.totalSale, 0) : 0);

    const totalMargin = totalSale - totalCost;
    const marginPct = totalSale > 0 ? (totalMargin / totalSale) * 100 : 0;

    const primaryBarrel =
      filteredOils.find((o) => o.isBarrel208 && o.hasRestockInPeriod) || filteredOils[0] || null;

    const criticalIssues = report.auditIssues.filter((a) => a.severity === "critical").length;

    return {
      totalLiters: Math.round((litersFromOils + manualLiters) * 100) / 100,
      catalogLiters: Math.round(litersFromOils * 100) / 100,
      manualLiters: Math.round(manualLiters * 100) / 100,
      otsCount: filteredOrders.length,
      totalCost,
      totalSale,
      totalMargin,
      marginPct,
      primaryBarrel,
      criticalIssues,
    };
  }, [filteredOils, filteredOrders, scope, includeManual, report.auditIssues]);

  // Chart 1: Monthly Consumption (Liters + OTs)
  const monthlyChartData = useMemo(() => {
    const map = new Map<
      string,
      { monthKey: string; label: string; liters: number; ots: number; sale: number; cost: number }
    >();
    for (const o of filteredOrders) {
      const cur = map.get(o.monthKey);
      if (!cur) {
        map.set(o.monthKey, {
          monthKey: o.monthKey,
          label:
            report.monthlySeries.find((m) => m.monthKey === o.monthKey)?.monthLabel || o.monthKey,
          liters: o.exactQty,
          ots: 1,
          sale: o.totalSale,
          cost: o.totalCost,
        });
      } else {
        cur.liters += o.exactQty;
        cur.ots += 1;
        cur.sale += o.totalSale;
        cur.cost += o.totalCost;
      }
    }
    return Array.from(map.values())
      .sort((a, b) => a.monthKey.localeCompare(b.monthKey))
      .map((x) => ({
        ...x,
        liters: Math.round(x.liters * 10) / 10,
      }));
  }, [filteredOrders, report.monthlySeries]);

  // Chart 2: Unit Cost vs Sale Price & Margin % evolution (for the main/selected oil)
  const costEvolutionOil = useMemo(() => {
    if (selectedOilCode !== "ALL") {
      return report.oils.find((o) => o.code === selectedOilCode) || report.oils[0];
    }
    return report.oils.find((o) => o.isBarrel208) || report.oils[0];
  }, [report.oils, selectedOilCode]);

  const costEvolutionData = useMemo(() => {
    if (!costEvolutionOil) return [];
    return report.monthlySeries
      .filter((m) => m.oilCode === costEvolutionOil.code && m.avgUnitCost > 10)
      .sort((a, b) => a.monthKey.localeCompare(b.monthKey));
  }, [report.monthlySeries, costEvolutionOil]);

  // Chart 3: Barrel Cycles (208L performance)
  const visibleCycles = useMemo(() => {
    return report.barrelCycles.filter((c) => {
      if (selectedOilCode !== "ALL") return c.oilCode === selectedOilCode;
      return activeOilCodesSet.has(c.oilCode);
    });
  }, [report.barrelCycles, selectedOilCode, activeOilCodesSet]);

  // Chart 4A: Share by Oil (Pie)
  const pieData = useMemo(() => {
    const items = filteredOils
      .map((o) => ({
        name: o.cleanName.length > 26 ? `${o.cleanName.slice(0, 26)}…` : o.cleanName,
        fullName: o.cleanName,
        value:
          Math.round(
            (scope === "since_restock"
              ? o.kardexNetSinceRestock || o.otsExactQtySinceRestock
              : o.otsExactQtyFull || o.kardexNetFull) * 10
          ) / 10,
      }))
      .filter((x) => x.value > 0);
    if (includeManual && kpis.manualLiters > 0) {
      items.push({
        name: "Manuales (Cod = 0)",
        fullName: "Aceites digitados a mano (Cod = 0)",
        value: kpis.manualLiters,
      });
    }
    return items.sort((a, b) => b.value - a.value);
  }, [filteredOils, scope, includeManual, kpis.manualLiters]);

  // Chart 4B: Top Vehicle Brands consuming oil
  const topBrandsData = useMemo(() => {
    const map = new Map<string, { brand: string; liters: number; ots: number }>();
    for (const o of filteredOrders) {
      const b = o.brand.toUpperCase() || "SIN MARCA";
      const cur = map.get(b);
      if (!cur) map.set(b, { brand: b, liters: o.exactQty, ots: 1 });
      else {
        cur.liters += o.exactQty;
        cur.ots += 1;
      }
    }
    return Array.from(map.values())
      .map((x) => ({ ...x, liters: Math.round(x.liters * 10) / 10 }))
      .sort((a, b) => b.liters - a.liters)
      .slice(0, 7);
  }, [filteredOrders]);

  // Audit issues filtered
  const visibleAuditIssues = useMemo(() => {
    return report.auditIssues.filter((a) => {
      if (auditTab !== "ALL" && a.type !== auditTab) return false;
      if (selectedOilCode !== "ALL" && a.code && a.code !== "0" && a.code !== selectedOilCode) {
        return false;
      }
      return true;
    });
  }, [report.auditIssues, auditTab, selectedOilCode]);

  // Searchable orders table
  const searchedOrders = useMemo(() => {
    const q = orderSearch.trim().toLowerCase();
    if (!q) return filteredOrders;
    return filteredOrders.filter(
      (o) =>
        o.folio.toLowerCase().includes(q) ||
        o.plate.toLowerCase().includes(q) ||
        o.brand.toLowerCase().includes(q) ||
        o.model.toLowerCase().includes(q) ||
        o.client.toLowerCase().includes(q) ||
        o.rawName.toLowerCase().includes(q) ||
        o.code.toLowerCase().includes(q)
    );
  }, [filteredOrders, orderSearch]);

  const totalOrderPages = Math.max(1, Math.ceil(searchedOrders.length / PAGE_SIZE));
  const paginatedOrders = searchedOrders.slice((orderPage - 1) * PAGE_SIZE, orderPage * PAGE_SIZE);

  return (
    <div className="space-y-7 print:space-y-5">
      {/* ================= EXECUTIVE HEADER WITH QM LOGO ================= */}
      <div className="rounded-[24px] bg-white dark:bg-[#101620] border border-[#e2e8f0] dark:border-[#1e293b] p-5 sm:p-7 shadow-sm">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="flex items-start sm:items-center gap-4">
            <div className="relative h-11 w-28 sm:h-12 sm:w-32 shrink-0 bg-white rounded-xl px-2.5 py-1.5 border border-[#e2e8f0] shadow-xs">
              <Image
                src="/logo-qm.png"
                alt="Quality Maule SpA"
                fill
                sizes="128px"
                className="object-contain p-1"
              />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 text-[10px] font-black uppercase tracking-widest px-2.5 py-0.5 rounded-full bg-[#009fe3]/10 text-[#009fe3]">
                  <Droplets className="w-3 h-3" />
                  <span>Gerencia · Control de Lubricantes</span>
                </span>
                {report.isDemo ? (
                  <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-amber-100 dark:bg-amber-950/50 text-amber-700 dark:text-amber-300">
                    Vista Demo · Sube tus CSV
                  </span>
                ) : (
                  <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300">
                    Datos Reales · {report.dateRange.from} → {report.dateRange.to}
                  </span>
                )}
              </div>
              <h1 className="text-xl sm:text-2xl font-extrabold text-[#0f172a] dark:text-white tracking-tight mt-1">
                Consumo de Aceites y Auditoría de Barriles
              </h1>
              <p className="text-xs text-[#64748b] dark:text-[#94a3b8] mt-0.5">
                Cruce automático de inventario, Kardex de bodega y órdenes de trabajo de Gestión Taller desde la última carga de cada barril.
              </p>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-wrap items-center gap-2 print:hidden">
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
              className="inline-flex items-center gap-2 h-10 px-4 rounded-full text-xs font-bold text-white bg-[#009fe3] hover:bg-[#0088c6] shadow-md shadow-[#009fe3]/25 transition-all cursor-pointer"
            >
              <Upload className="w-3.5 h-3.5" />
              <span>Cargar CSVs</span>
            </button>
            <button
              type="button"
              onClick={() => exportOilReportToExcel(report, scope)}
              className="inline-flex items-center gap-2 h-10 px-4 rounded-full text-xs font-bold text-[#0f172a] dark:text-white bg-[#f8fafc] dark:bg-[#161e2c] border border-[#e2e8f0] dark:border-[#1e293b] hover:border-[#009fe3] transition-all cursor-pointer"
            >
              <Download className="w-3.5 h-3.5 text-[#009fe3]" />
              <span>Exportar Excel</span>
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 h-10 px-3.5 rounded-full text-xs font-bold text-[#475569] dark:text-[#94a3b8] bg-[#f8fafc] dark:bg-[#161e2c] border border-[#e2e8f0] dark:border-[#1e293b] hover:text-[#009fe3] transition-all cursor-pointer"
              title="Imprimir o guardar como PDF"
            >
              <Printer className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">PDF</span>
            </button>
            {!report.isDemo && (
              <button
                type="button"
                onClick={handleResetDemo}
                className="inline-flex items-center gap-1.5 h-10 px-3.5 rounded-full text-xs font-bold text-slate-500 hover:text-red-500 bg-[#f8fafc] dark:bg-[#161e2c] border border-[#e2e8f0] dark:border-[#1e293b] transition-all cursor-pointer"
                title="Limpiar datos cargados localmente"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Smart Dropzone + Loaded File Status Pills */}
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
          className={`mt-5 rounded-[18px] border border-dashed px-4 py-3.5 transition-all cursor-pointer flex flex-col md:flex-row md:items-center justify-between gap-3 print:hidden ${
            isDragging
              ? "border-[#009fe3] bg-[#009fe3]/10"
              : "border-[#cbd5e1] dark:border-[#2a3649] bg-[#f8fafc]/80 dark:bg-[#0d131d] hover:border-[#009fe3]"
          }`}
        >
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-[#009fe3]/10 text-[#009fe3] flex items-center justify-center shrink-0">
              <FileSpreadsheet className="w-4 h-4" />
            </div>
            <div>
              <p className="text-xs font-bold text-[#0f172a] dark:text-white">
                Arrastra aquí los 3 CSV de Gestión Taller (o haz clic para elegirlos juntos)
              </p>
              <p className="text-[11px] text-[#64748b] dark:text-[#94a3b8]">
                Se detectan automáticamente por sus columnas y se procesan 100% en tu navegador (privado).
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {[
              { key: "productos", label: "productos.csv", file: report.loadedFiles.productos },
              { key: "movimientos", label: "movimientos.csv", file: report.loadedFiles.movimientos },
              { key: "gastos", label: "gastos.csv", file: report.loadedFiles.gastos },
            ].map((slot) => (
              <span
                key={slot.key}
                className={`inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-1 rounded-full border ${
                  slot.file
                    ? "bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border-emerald-500/30"
                    : "bg-white dark:bg-[#161e2c] text-[#64748b] dark:text-[#94a3b8] border-[#e2e8f0] dark:border-[#1e293b]"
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

        <AnimatePresence>
          {uploadNotice && (
            <motion.p
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="mt-3 text-xs font-semibold text-emerald-700 dark:text-emerald-400 flex items-center gap-1.5"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>{uploadNotice}</span>
            </motion.p>
          )}
          {uploadError && (
            <motion.p
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="mt-3 text-xs font-semibold text-red-600 dark:text-red-400 flex items-center gap-1.5"
            >
              <AlertTriangle className="w-3.5 h-3.5" />
              <span>{uploadError}</span>
            </motion.p>
          )}
        </AnimatePresence>
      </div>

      {/* ================= MINIMALIST INTERACTIVE FILTER BAR ================= */}
      <div className="rounded-[20px] bg-white dark:bg-[#101620] border border-[#e2e8f0] dark:border-[#1e293b] p-4 shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-3.5 print:hidden">
        {/* Window scope switcher */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider text-[#64748b] mr-1">
            <SlidersHorizontal className="w-3.5 h-3.5 text-[#009fe3]" />
            <span>Ventana:</span>
          </span>
          <div className="inline-flex p-1 rounded-full bg-[#f1f5f9] dark:bg-[#161e2c] border border-[#e2e8f0] dark:border-[#1e293b]">
            {[
              { id: "since_restock" as const, label: "Desde última carga de barril" },
              { id: "full_period" as const, label: "Período completo" },
            ].map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => {
                  setScope(opt.id);
                  setOrderPage(1);
                }}
                className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer ${
                  scope === opt.id
                    ? "bg-[#009fe3] text-white shadow-sm"
                    : "text-[#475569] dark:text-[#94a3b8] hover:text-[#0f172a] dark:hover:text-white"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {/* Oil / Category / Manual toggles */}
        <div className="flex flex-wrap items-center gap-2.5">
          <select
            value={categoryFilter}
            onChange={(e) => {
              setCategoryFilter(e.target.value as typeof categoryFilter);
              setSelectedOilCode("ALL");
              setOrderPage(1);
            }}
            className="h-9 px-3 rounded-full bg-[#f8fafc] dark:bg-[#161e2c] border border-[#e2e8f0] dark:border-[#1e293b] text-xs font-semibold text-[#0f172a] dark:text-white focus:outline-none focus:border-[#009fe3]"
          >
            <option value="ALL">Todas las categorías</option>
            <option value="motor_barril">Barriles 208L (Motor)</option>
            <option value="motor_bidon">Bidones / Motor</option>
            <option value="transmision">Caja / Diferencial / ATF</option>
          </select>

          <select
            value={selectedOilCode}
            onChange={(e) => {
              setSelectedOilCode(e.target.value);
              setOrderPage(1);
            }}
            className="h-9 px-3 rounded-full bg-[#f8fafc] dark:bg-[#161e2c] border border-[#e2e8f0] dark:border-[#1e293b] text-xs font-semibold text-[#0f172a] dark:text-white focus:outline-none focus:border-[#009fe3] max-w-[260px]"
          >
            <option value="ALL">Todos los aceites ({report.oils.length})</option>
            {report.oils.map((o) => (
              <option key={o.code} value={o.code}>
                {o.code} · {o.cleanName}
              </option>
            ))}
          </select>

          <label className="inline-flex items-center gap-2 h-9 px-3.5 rounded-full bg-[#f8fafc] dark:bg-[#161e2c] border border-[#e2e8f0] dark:border-[#1e293b] text-xs font-semibold text-[#334155] dark:text-[#cbd5e1] cursor-pointer select-none">
            <input
              type="checkbox"
              checked={includeManual}
              onChange={(e) => {
                setIncludeManual(e.target.checked);
                setOrderPage(1);
              }}
              className="accent-[#009fe3] w-3.5 h-3.5"
            />
            <span>Incluir manuales (Cod = 0)</span>
          </label>
        </div>
      </div>

      {/* ================= 4 EXECUTIVE KPI CARDS (WITH BRIEF EXPLANATIONS) ================= */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-[20px] bg-white dark:bg-[#101620] border border-[#e2e8f0] dark:border-[#1e293b] p-5 shadow-sm"
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#64748b]">
              Consumo Real Auditado
            </span>
            <div className="w-8 h-8 rounded-xl bg-[#009fe3]/10 text-[#009fe3] flex items-center justify-center">
              <Droplets className="w-4 h-4" />
            </div>
          </div>
          <p className="text-3xl font-black text-[#0f172a] dark:text-white tracking-tight mt-2">
            {fmtNum(kpis.totalLiters, 1)}{" "}
            <span className="text-base font-bold text-[#009fe3]">L / u.</span>
          </p>
          <p className="text-[11px] font-semibold text-[#475569] dark:text-[#cbd5e1] mt-1">
            En {kpis.otsCount} órdenes de trabajo
            {kpis.manualLiters > 0 ? ` (incl. ${fmtNum(kpis.manualLiters, 1)} manuales)` : ""}
          </p>
          <p className="text-[11px] text-[#64748b] dark:text-[#94a3b8] mt-2 pt-2 border-t border-[#f1f5f9] dark:border-[#1e293b]">
            Refleja los litros exactos salidos del taller, descontando devoluciones de OT y corrigiendo redondeos.
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.05 }}
          className="rounded-[20px] bg-white dark:bg-[#101620] border border-[#e2e8f0] dark:border-[#1e293b] p-5 shadow-sm"
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#64748b]">
              Venta y Margen Bruto
            </span>
            <div className="w-8 h-8 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
              <DollarSign className="w-4 h-4" />
            </div>
          </div>
          <p className="text-3xl font-black text-[#0f172a] dark:text-white tracking-tight mt-2">
            {fmtCLP(kpis.totalSale)}
          </p>
          <p className="text-[11px] font-semibold text-emerald-600 dark:text-emerald-400 mt-1">
            Margen: {fmtCLP(kpis.totalMargin)} ({fmtNum(kpis.marginPct, 1)}%) · Costo {fmtCLP(kpis.totalCost)}
          </p>
          <p className="text-[11px] text-[#64748b] dark:text-[#94a3b8] mt-2 pt-2 border-t border-[#f1f5f9] dark:border-[#1e293b]">
            Refleja la facturación neta en lubricantes y la ganancia real tras descontar el costo de reposición.
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="rounded-[20px] bg-white dark:bg-[#101620] border border-[#e2e8f0] dark:border-[#1e293b] p-5 shadow-sm"
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#64748b]">
              Autonomía Barril Principal
            </span>
            <div className="w-8 h-8 rounded-xl bg-[#2d3139]/10 dark:bg-white/10 text-[#2d3139] dark:text-white flex items-center justify-center">
              <Gauge className="w-4 h-4" />
            </div>
          </div>
          <p className="text-3xl font-black text-[#0f172a] dark:text-white tracking-tight mt-2">
            {kpis.primaryBarrel?.estimatedDaysLeft !== null &&
            kpis.primaryBarrel?.estimatedDaysLeft !== undefined
              ? `~${kpis.primaryBarrel.estimatedDaysLeft} días`
              : "Sin stock"}
          </p>
          <p className="text-[11px] font-semibold text-[#475569] dark:text-[#cbd5e1] mt-1 truncate">
            {kpis.primaryBarrel
              ? `${kpis.primaryBarrel.code} · Ritmo ${fmtNum(kpis.primaryBarrel.dailyRateSinceRestock, 2)} L/día`
              : "Sin barril activo"}
          </p>
          <p className="text-[11px] text-[#64748b] dark:text-[#94a3b8] mt-2 pt-2 border-t border-[#f1f5f9] dark:border-[#1e293b]">
            Refleja cuántos días duraría el saldo teórico del barril líder al ritmo de salida actual para anticipar compras.
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
          className="rounded-[20px] bg-white dark:bg-[#101620] border border-[#e2e8f0] dark:border-[#1e293b] p-5 shadow-sm"
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#64748b]">
              Auditoría y Fugas
            </span>
            <div
              className={`w-8 h-8 rounded-xl flex items-center justify-center ${
                report.summary.totalNotDeductedLiters > 0
                  ? "bg-amber-500/15 text-amber-600 dark:text-amber-400"
                  : "bg-emerald-500/10 text-emerald-600"
              }`}
            >
              <ShieldAlert className="w-4 h-4" />
            </div>
          </div>
          <p className="text-3xl font-black text-[#0f172a] dark:text-white tracking-tight mt-2">
            {fmtNum(report.summary.totalNotDeductedLiters, 1)}{" "}
            <span className="text-base font-bold text-amber-600 dark:text-amber-400">L</span>
          </p>
          <p className="text-[11px] font-semibold text-[#475569] dark:text-[#cbd5e1] mt-1">
            {report.summary.totalManualEntries} manuales · {report.summary.totalRoundingRows} redondeos corregidos
          </p>
          <p className="text-[11px] text-[#64748b] dark:text-[#94a3b8] mt-2 pt-2 border-t border-[#f1f5f9] dark:border-[#1e293b]">
            Refleja litros cobrados que no descontaron stock (typos con Cod=0 o Rebajado=NO) para explicar diferencias físicas.
          </p>
        </motion.div>
      </div>

      {/* ================= BARREL LEVEL & ACTIVE OILS CARDS ================= */}
      <div className="rounded-[24px] bg-white dark:bg-[#101620] border border-[#e2e8f0] dark:border-[#1e293b] p-5 sm:p-6 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-5">
          <div>
            <h2 className="text-base sm:text-lg font-extrabold text-[#0f172a] dark:text-white tracking-tight">
              Estado por Aceite · {scope === "since_restock" ? "Desde Última Carga Real" : "Acumulado del Período"}
            </h2>
            <SectionCaption text="Refleja el consumo exacto desde la última factura de compra de cada barril/aceite, su nivel remanente teórico y el saldo ajustado por fugas detectadas." />
          </div>
          <span className="text-[11px] font-semibold text-[#64748b] whitespace-nowrap">
            Solo aceites con movimiento en el período ({filteredOils.length})
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filteredOils.map((oil) => {
            const consumed =
              scope === "since_restock"
                ? oil.kardexNetSinceRestock || oil.otsExactQtySinceRestock
                : oil.otsExactQtyFull || oil.kardexNetFull;
            const sale = scope === "since_restock" ? oil.saleSinceRestock : oil.saleFull;
            const marginPct =
              scope === "since_restock" ? oil.marginPctSinceRestock : oil.marginPctFull;
            const barrelCap = oil.lastRestockQty > 0 ? oil.lastRestockQty : oil.isBarrel208 ? 208 : 0;
            const consumedPct =
              barrelCap > 0 ? Math.min(100, Math.round((oil.kardexNetSinceRestock / barrelCap) * 100)) : 0;
            const isLowStock =
              oil.stockActual <= oil.stockCritico || oil.stockActual < 0 || consumedPct >= 90;

            return (
              <div
                key={oil.code}
                className="rounded-[18px] bg-[#f8fafc] dark:bg-[#0d131d] border border-[#e2e8f0] dark:border-[#1e293b] p-4 flex flex-col justify-between gap-3.5 hover:border-[#009fe3]/60 transition-colors"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded bg-[#2d3139] text-white dark:bg-[#1e293b]">
                          {oil.code}
                        </span>
                        {oil.isBarrel208 && (
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-[#009fe3]/15 text-[#009fe3]">
                            Barril 208L
                          </span>
                        )}
                        {oil.hasRestockInPeriod && oil.discrepancyCountSinceRestock === 0 && (
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-700 dark:text-emerald-400">
                            Cuadre 100%
                          </span>
                        )}
                      </div>
                      <h3 className="text-sm font-extrabold text-[#0f172a] dark:text-white mt-1.5 leading-snug">
                        {oil.cleanName}
                      </h3>
                    </div>

                    <div className="text-right shrink-0">
                      <span className="text-[10px] font-bold uppercase text-[#64748b] block">
                        Stock sist.
                      </span>
                      <span
                        className={`text-sm font-black ${
                          oil.stockActual < 0
                            ? "text-red-600 dark:text-red-400"
                            : isLowStock
                            ? "text-amber-600 dark:text-amber-400"
                            : "text-emerald-600 dark:text-emerald-400"
                        }`}
                      >
                        {fmtNum(oil.stockActual, 1)} L
                      </span>
                    </div>
                  </div>

                  {/* Last restock info */}
                  <div className="mt-3 text-[11px] text-[#475569] dark:text-[#94a3b8] flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 text-[#009fe3] shrink-0" />
                    {oil.hasRestockInPeriod ? (
                      <span>
                        Última carga: <strong className="text-[#0f172a] dark:text-white">{oil.lastRestockDate}</strong>{" "}
                        (+{oil.lastRestockQty} L · Fac. {oil.lastRestockInvoice})
                      </span>
                    ) : (
                      <span className="text-amber-600 dark:text-amber-400 font-semibold">
                        Sin factura de compra registrada en este período
                      </span>
                    )}
                  </div>

                  {/* Barrel progress bar when restock exists */}
                  {oil.hasRestockInPeriod && barrelCap > 0 && (
                    <div className="mt-3">
                      <div className="flex items-center justify-between text-[11px] mb-1">
                        <span className="font-semibold text-[#475569] dark:text-[#94a3b8]">
                          Consumido del barril: <strong className="text-[#0f172a] dark:text-white">{fmtNum(oil.kardexNetSinceRestock, 1)} / {barrelCap} L</strong>
                        </span>
                        <span className={`font-black ${consumedPct >= 90 ? "text-red-600 dark:text-red-400" : "text-[#009fe3]"}`}>
                          {consumedPct}%
                        </span>
                      </div>
                      <div className="h-2 w-full rounded-full bg-[#e2e8f0] dark:bg-[#1e293b] overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all duration-500 ${
                            consumedPct >= 90
                              ? "bg-red-500"
                              : consumedPct >= 70
                              ? "bg-amber-500"
                              : "bg-[#009fe3]"
                          }`}
                          style={{ width: `${consumedPct}%` }}
                        />
                      </div>
                    </div>
                  )}
                </div>

                {/* Bottom metrics row */}
                <div className="pt-3 border-t border-[#e2e8f0] dark:border-[#1e293b] grid grid-cols-3 gap-2 text-center">
                  <div>
                    <span className="block text-[10px] font-bold uppercase text-[#64748b]">Consumo</span>
                    <span className="text-xs font-black text-[#0f172a] dark:text-white">
                      {fmtNum(consumed, 1)} L
                    </span>
                  </div>
                  <div>
                    <span className="block text-[10px] font-bold uppercase text-[#64748b]">Venta</span>
                    <span className="text-xs font-black text-[#0f172a] dark:text-white">
                      {fmtCLP(sale)}
                    </span>
                  </div>
                  <div>
                    <span className="block text-[10px] font-bold uppercase text-[#64748b]">Margen</span>
                    <span className="text-xs font-black text-emerald-600 dark:text-emerald-400">
                      {fmtNum(marginPct, 1)}%
                    </span>
                  </div>
                </div>

                {/* Leakage alert inside card if applicable */}
                {oil.fugasLitrosNoRebajados > 0 && (
                  <div className="rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-300/60 dark:border-amber-800/60 px-3 py-2 text-[11px] text-amber-800 dark:text-amber-300 leading-snug">
                    <strong>Ajuste físico estimado:</strong> hay{" "}
                    <strong>{fmtNum(oil.fugasLitrosNoRebajados, 1)} L</strong> vendidos sin rebaje en sistema → saldo físico estimado:{" "}
                    <strong>{fmtNum(oil.stockAjustadoPorFugas, 1)} L</strong>.
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* ================= CHARTS GRID (4 INTERACTIVE CHARTS WITH EXPLANATIONS) ================= */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* CHART 1: Monthly Consumption (Liters + OTs) */}
        <div className="lg:col-span-7 rounded-[24px] bg-white dark:bg-[#101620] border border-[#e2e8f0] dark:border-[#1e293b] p-5 sm:p-6 shadow-sm">
          <div className="mb-4">
            <h3 className="text-base font-extrabold text-[#0f172a] dark:text-white flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-[#009fe3]" />
              <span>Consumo Mensual de Aceite (Litros Reales vs OTs)</span>
            </h3>
            <SectionCaption text="Refleja la demanda mensual en litros exactos (barras celestes) junto al número de órdenes de trabajo atendidas (línea oscura), permitiendo identificar meses pico y estacionalidad." />
          </div>

          <div className="h-[280px] w-full">
            {monthlyChartData.length === 0 ? (
              <div className="h-full flex items-center justify-center text-xs text-[#64748b]">
                Sin órdenes para los filtros seleccionados.
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart data={monthlyChartData} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" opacity={0.45} vertical={false} />
                  <XAxis dataKey="label" tick={{ fontSize: 11, fill: "#64748b" }} axisLine={false} tickLine={false} />
                  <YAxis yAxisId="left" tick={{ fontSize: 11, fill: "#64748b" }} axisLine={false} tickLine={false} unit="L" />
                  <YAxis yAxisId="right" orientation="right" tick={{ fontSize: 11, fill: "#64748b" }} axisLine={false} tickLine={false} />
                  <Tooltip
                    contentStyle={{
                      borderRadius: "14px",
                      border: "1px solid #e2e8f0",
                      fontSize: "12px",
                      boxShadow: "0 10px 25px rgba(0,0,0,0.08)",
                    }}
                    formatter={(val, name) => {
                      const n = Number(val) || 0;
                      if (name === "Litros reales") return [`${fmtNum(n, 1)} L`, name];
                      return [`${n} OTs`, name];
                    }}
                  />
                  <Bar
                    yAxisId="left"
                    dataKey="liters"
                    name="Litros reales"
                    fill="#009fe3"
                    radius={[8, 8, 0, 0]}
                    maxBarSize={42}
                  />
                  <Line
                    yAxisId="right"
                    type="monotone"
                    dataKey="ots"
                    name="Órdenes (OT)"
                    stroke="#2d3139"
                    strokeWidth={2.5}
                    dot={{ r: 3.5, fill: "#2d3139" }}
                  />
                </ComposedChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* CHART 2: Share by Oil Type (Donut) */}
        <div className="lg:col-span-5 rounded-[24px] bg-white dark:bg-[#101620] border border-[#e2e8f0] dark:border-[#1e293b] p-5 sm:p-6 shadow-sm flex flex-col justify-between">
          <div>
            <h3 className="text-base font-extrabold text-[#0f172a] dark:text-white">
              Participación por Tipo de Aceite
            </h3>
            <SectionCaption text="Refleja qué porcentaje del volumen total del taller se concentra en cada viscosidad o barril para priorizar presupuesto de reposición." />
          </div>

          <div className="h-[220px] w-full mt-2">
            {pieData.length === 0 ? (
              <div className="h-full flex items-center justify-center text-xs text-[#64748b]">
                Sin datos de participación.
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={56}
                    outerRadius={86}
                    paddingAngle={3}
                  >
                    {pieData.map((_, idx) => (
                      <Cell key={idx} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      borderRadius: "14px",
                      border: "1px solid #e2e8f0",
                      fontSize: "12px",
                    }}
                    formatter={(val) => [`${fmtNum(Number(val) || 0, 1)} L / u.`, "Consumo"]}
                  />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 pt-2 border-t border-[#f1f5f9] dark:border-[#1e293b]">
            {pieData.slice(0, 6).map((item, idx) => (
              <div key={item.name} className="flex items-center justify-between gap-2 text-[11px]">
                <div className="flex items-center gap-1.5 min-w-0">
                  <span
                    className="w-2.5 h-2.5 rounded-full shrink-0"
                    style={{ backgroundColor: PIE_COLORS[idx % PIE_COLORS.length] }}
                  />
                  <span className="truncate text-[#475569] dark:text-[#cbd5e1]" title={item.fullName}>
                    {item.name}
                  </span>
                </div>
                <span className="font-bold text-[#0f172a] dark:text-white shrink-0">
                  {fmtNum(item.value, 1)}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* CHART 3: Barrel Cycles Performance (208L) */}
        <div className="lg:col-span-6 rounded-[24px] bg-white dark:bg-[#101620] border border-[#e2e8f0] dark:border-[#1e293b] p-5 sm:p-6 shadow-sm">
          <div className="mb-4">
            <h3 className="text-base font-extrabold text-[#0f172a] dark:text-white">
              Rendimiento por Ciclo de Barril (Tambores 208L)
            </h3>
            <SectionCaption text="Refleja cuántos litros netos salieron entre cada factura de compra de barril frente a la línea de capacidad nominal (208 L), junto a los días que duró cada tambor." />
          </div>

          <div className="h-[260px] w-full">
            {visibleCycles.length === 0 ? (
              <div className="h-full flex items-center justify-center text-xs text-[#64748b]">
                No hay ciclos de barril 208L para el aceite filtrado.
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
                    oil: c.oilCode,
                    isCurrent: c.isCurrent,
                  }))}
                  margin={{ top: 10, right: 12, left: -12, bottom: 0 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" opacity={0.45} vertical={false} />
                  <XAxis dataKey="label" tick={{ fontSize: 11, fill: "#64748b" }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 11, fill: "#64748b" }} axisLine={false} tickLine={false} unit="L" domain={[0, 240]} />
                  <ReferenceLine
                    y={208}
                    stroke="#f59e0b"
                    strokeDasharray="4 4"
                    label={{ value: "208 L", position: "insideTopRight", fill: "#d97706", fontSize: 10, fontWeight: 700 }}
                  />
                  <Tooltip
                    contentStyle={{
                      borderRadius: "14px",
                      border: "1px solid #e2e8f0",
                      fontSize: "12px",
                    }}
                    formatter={(val, _name, props) => {
                      const p = props.payload;
                      return [
                        `${fmtNum(Number(val) || 0, 1)} L · ${p.days} días (${p.rate} L/día · Fac. ${p.invoice})`,
                        p.isCurrent ? "Barril Actual" : "Ciclo Cerrado",
                      ];
                    }}
                  />
                  <Bar dataKey="consumed" radius={[8, 8, 0, 0]} maxBarSize={44}>
                    {visibleCycles.map((c, idx) => (
                      <Cell key={idx} fill={c.isCurrent ? "#009fe3" : "#2d3139"} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* CHART 4: Unit Cost vs Sale Price & Margin Evolution */}
        <div className="lg:col-span-6 rounded-[24px] bg-white dark:bg-[#101620] border border-[#e2e8f0] dark:border-[#1e293b] p-5 sm:p-6 shadow-sm">
          <div className="mb-4">
            <h3 className="text-base font-extrabold text-[#0f172a] dark:text-white">
              Evolución de Costo vs Precio Venta ({costEvolutionOil?.code || "Aceite"})
            </h3>
            <SectionCaption text="Refleja si el costo unitario de compra por litro ha subido frente al precio de venta al cliente, alertando cuando el margen del taller se comprime." />
          </div>

          <div className="h-[260px] w-full">
            {costEvolutionData.length === 0 ? (
              <div className="h-full flex items-center justify-center text-xs text-[#64748b]">
                Sin historial suficiente de precios unitarios para este aceite.
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={costEvolutionData} margin={{ top: 10, right: 12, left: 0, bottom: 0 }}>
                  <defs>
                    <linearGradient id="qmSaleGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#009fe3" stopOpacity={0.25} />
                      <stop offset="95%" stopColor="#009fe3" stopOpacity={0.02} />
                    </linearGradient>
                    <linearGradient id="qmCostGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.25} />
                      <stop offset="95%" stopColor="#f59e0b" stopOpacity={0.02} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" opacity={0.45} vertical={false} />
                  <XAxis dataKey="monthLabel" tick={{ fontSize: 11, fill: "#64748b" }} axisLine={false} tickLine={false} />
                  <YAxis
                    tick={{ fontSize: 11, fill: "#64748b" }}
                    axisLine={false}
                    tickLine={false}
                    tickFormatter={(v) => `$${(Number(v) / 1000).toFixed(0)}k`}
                  />
                  <Tooltip
                    contentStyle={{
                      borderRadius: "14px",
                      border: "1px solid #e2e8f0",
                      fontSize: "12px",
                    }}
                    formatter={(val, name) => [fmtCLP(Number(val) || 0), name]}
                  />
                  <Area
                    type="monotone"
                    dataKey="avgUnitSale"
                    name="Venta neta / L"
                    stroke="#009fe3"
                    strokeWidth={2.5}
                    fill="url(#qmSaleGrad)"
                  />
                  <Area
                    type="monotone"
                    dataKey="avgUnitCost"
                    name="Costo compra / L"
                    stroke="#f59e0b"
                    strokeWidth={2.5}
                    fill="url(#qmCostGrad)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>
      </div>

      {/* ================= TOP BRANDS + AUDIT PANEL ================= */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Top Vehicle Brands */}
        <div className="lg:col-span-5 rounded-[24px] bg-white dark:bg-[#101620] border border-[#e2e8f0] dark:border-[#1e293b] p-5 sm:p-6 shadow-sm">
          <div className="mb-4">
            <h3 className="text-base font-extrabold text-[#0f172a] dark:text-white">
              Top Marcas de Vehículos Atendidas
            </h3>
            <SectionCaption text="Refleja qué marcas de vehículos representan el mayor consumo de aceite en el taller dentro de la ventana filtrada." />
          </div>

          <div className="h-[260px] w-full">
            {topBrandsData.length === 0 ? (
              <div className="h-full flex items-center justify-center text-xs text-[#64748b]">
                Sin datos de vehículos.
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={topBrandsData}
                  layout="vertical"
                  margin={{ top: 4, right: 16, left: 10, bottom: 4 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" opacity={0.4} horizontal={false} />
                  <XAxis type="number" tick={{ fontSize: 11, fill: "#64748b" }} axisLine={false} tickLine={false} unit="L" />
                  <YAxis
                    type="category"
                    dataKey="brand"
                    width={92}
                    tick={{ fontSize: 11, fill: "#475569", fontWeight: 600 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    contentStyle={{
                      borderRadius: "14px",
                      border: "1px solid #e2e8f0",
                      fontSize: "12px",
                    }}
                    formatter={(val, _n, p) => [`${fmtNum(Number(val) || 0, 1)} L (${p.payload.ots} OTs)`, "Consumo"]}
                  />
                  <Bar dataKey="liters" fill="#009fe3" radius={[0, 8, 8, 0]} barSize={18} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* Forensic Audit Panel */}
        <div className="lg:col-span-7 rounded-[24px] bg-white dark:bg-[#101620] border border-[#e2e8f0] dark:border-[#1e293b] p-5 sm:p-6 shadow-sm flex flex-col">
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 mb-4">
            <div>
              <h3 className="text-base font-extrabold text-[#0f172a] dark:text-white flex items-center gap-2">
                <ShieldAlert className="w-4 h-4 text-amber-500" />
                <span>Auditoría de Calidad de Datos ({visibleAuditIssues.length})</span>
              </h3>
              <SectionCaption text="Refleja errores detectados automáticamente en Gestión Taller: aceites escritos a mano (Cod = 0), salidas sin rebaje de bodega, redondeos y stocks negativos." />
            </div>
          </div>

          <div className="flex flex-wrap gap-1.5 mb-3 print:hidden">
            {[
              { id: "ALL" as const, label: "Todos" },
              { id: "manual_typo" as const, label: "Manuales / Typos" },
              { id: "not_deducted" as const, label: "Sin Rebaje" },
              { id: "rounding_bug" as const, label: "Redondeos" },
              { id: "negative_stock" as const, label: "Stock Negativo" },
            ].map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setAuditTab(t.id)}
                className={`px-3 py-1 rounded-full text-[11px] font-bold transition-all cursor-pointer ${
                  auditTab === t.id
                    ? "bg-[#2d3139] text-white dark:bg-[#009fe3]"
                    : "bg-[#f1f5f9] dark:bg-[#161e2c] text-[#475569] dark:text-[#94a3b8] hover:text-[#0f172a]"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          <div className="space-y-2.5 max-h-[250px] overflow-y-auto pr-1">
            {visibleAuditIssues.length === 0 ? (
              <div className="rounded-2xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-900 p-4 text-xs text-emerald-700 dark:text-emerald-300 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>Sin anomalías en esta categoría para los filtros seleccionados.</span>
              </div>
            ) : (
              visibleAuditIssues.map((issue) => (
                <div
                  key={issue.id}
                  className={`rounded-2xl p-3.5 border text-xs ${
                    issue.severity === "critical"
                      ? "bg-red-50/70 dark:bg-red-950/25 border-red-200 dark:border-red-900/60"
                      : issue.severity === "warning"
                      ? "bg-amber-50/70 dark:bg-amber-950/25 border-amber-200 dark:border-amber-900/60"
                      : "bg-sky-50/70 dark:bg-sky-950/25 border-sky-200 dark:border-sky-900/60"
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <p className="font-bold text-[#0f172a] dark:text-white">{issue.title}</p>
                    {issue.impactLiters !== undefined && issue.impactLiters > 0 && (
                      <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-white/80 dark:bg-[#101620] text-[#0f172a] dark:text-white shrink-0">
                        {fmtNum(issue.impactLiters, 1)} L
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] text-[#475569] dark:text-[#cbd5e1] mt-1 leading-relaxed">
                    {issue.detail}
                  </p>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* ================= CLEAN AUDITABLE ORDERS TABLE ================= */}
      <div className="rounded-[24px] bg-white dark:bg-[#101620] border border-[#e2e8f0] dark:border-[#1e293b] p-5 sm:p-6 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
          <div>
            <h3 className="text-base font-extrabold text-[#0f172a] dark:text-white">
              Detalle Limpio de Órdenes de Trabajo ({searchedOrders.length})
            </h3>
            <SectionCaption text="Refleja cada salida de aceite por OT con la cantidad real corregida (sin redondeos de Gestión Taller), costo, venta, margen y alertas por fila." />
          </div>

          <div className="relative w-full sm:w-72 print:hidden">
            <Search className="w-3.5 h-3.5 text-[#94a3b8] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={orderSearch}
              onChange={(e) => {
                setOrderSearch(e.target.value);
                setOrderPage(1);
              }}
              placeholder="Buscar folio, patente, marca, aceite..."
              className="w-full h-9 pl-9 pr-3.5 rounded-full bg-[#f8fafc] dark:bg-[#161e2c] border border-[#e2e8f0] dark:border-[#1e293b] text-xs text-[#0f172a] dark:text-white focus:outline-none focus:border-[#009fe3]"
            />
          </div>
        </div>

        {/* Mobile Cards */}
        <div className="md:hidden space-y-2.5">
          {paginatedOrders.map((o) => (
            <div
              key={o.id}
              className="rounded-2xl bg-[#f8fafc] dark:bg-[#0d131d] border border-[#e2e8f0] dark:border-[#1e293b] p-3.5 space-y-1.5 text-xs"
            >
              <div className="flex items-center justify-between">
                <span className="font-black text-[#0f172a] dark:text-white">
                  OT #{o.folio} · {o.date}
                </span>
                <span className="font-black text-[#009fe3]">{fmtNum(o.exactQty, 2)} L</span>
              </div>
              <p className="font-bold text-[#334155] dark:text-[#e2e8f0]">{o.rawName}</p>
              <p className="text-[11px] text-[#64748b]">
                {o.brand} {o.model} · {o.plate}
              </p>
              <div className="flex items-center justify-between pt-1.5 border-t border-[#e2e8f0] dark:border-[#1e293b]">
                <span className="text-[11px] text-[#64748b]">Costo {fmtCLP(o.totalCost)}</span>
                <span className="font-bold text-emerald-600 dark:text-emerald-400">
                  Venta {fmtCLP(o.totalSale)}
                </span>
              </div>
            </div>
          ))}
        </div>

        {/* Desktop Table */}
        <div className="hidden md:block overflow-x-auto rounded-2xl border border-[#e2e8f0] dark:border-[#1e293b]">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#f8fafc] dark:bg-[#161e2c] text-[#475569] dark:text-[#94a3b8] uppercase font-bold tracking-wider border-b border-[#e2e8f0] dark:border-[#1e293b]">
              <tr>
                <th className="py-2.5 px-3.5">OT / Fecha</th>
                <th className="py-2.5 px-3.5">Vehículo</th>
                <th className="py-2.5 px-3.5">Aceite</th>
                <th className="py-2.5 px-3.5 text-right">Cant. Real</th>
                <th className="py-2.5 px-3.5 text-right">Costo</th>
                <th className="py-2.5 px-3.5 text-right">Venta</th>
                <th className="py-2.5 px-3.5 text-right">Margen</th>
                <th className="py-2.5 px-3.5">Estado</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#e2e8f0] dark:divide-[#1e293b]">
              {paginatedOrders.map((o) => (
                <tr key={o.id} className="hover:bg-slate-50 dark:hover:bg-white/[0.02]">
                  <td className="py-2.5 px-3.5 whitespace-nowrap">
                    <span className="font-bold text-[#0f172a] dark:text-white">#{o.folio}</span>
                    <span className="block text-[10px] text-[#64748b]">{o.date}</span>
                  </td>
                  <td className="py-2.5 px-3.5">
                    <span className="font-semibold text-[#0f172a] dark:text-white">
                      {o.brand} {o.model}
                    </span>
                    <span className="block text-[10px] text-[#64748b] font-mono">{o.plate}</span>
                  </td>
                  <td className="py-2.5 px-3.5 max-w-[260px]">
                    <span className="font-semibold text-[#0f172a] dark:text-white block truncate" title={o.rawName}>
                      {o.rawName}
                    </span>
                    <span className="text-[10px] text-[#64748b] font-mono">Cod: {o.code}</span>
                  </td>
                  <td className="py-2.5 px-3.5 text-right whitespace-nowrap">
                    <span className="font-black text-[#009fe3]">{fmtNum(o.exactQty, 2)}</span>
                    {o.wasRounded && (
                      <span
                        className="block text-[10px] text-amber-600 dark:text-amber-400"
                        title="Gestión Taller mostraba un entero redondeado"
                      >
                        orig: {o.qtyColumn}
                      </span>
                    )}
                  </td>
                  <td className="py-2.5 px-3.5 text-right whitespace-nowrap text-[#475569] dark:text-[#94a3b8]">
                    {fmtCLP(o.totalCost)}
                  </td>
                  <td className="py-2.5 px-3.5 text-right whitespace-nowrap font-bold text-[#0f172a] dark:text-white">
                    {fmtCLP(o.totalSale)}
                  </td>
                  <td className="py-2.5 px-3.5 text-right whitespace-nowrap font-bold text-emerald-600 dark:text-emerald-400">
                    {fmtCLP(o.margin)}
                  </td>
                  <td className="py-2.5 px-3.5 whitespace-nowrap">
                    <div className="flex flex-wrap gap-1">
                      {o.isManual && (
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-red-100 dark:bg-red-950/50 text-red-700 dark:text-red-300">
                          Manual Cod=0
                        </span>
                      )}
                      {!o.isManual && o.rebajado !== "SI" && (
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-red-100 dark:bg-red-950/50 text-red-700 dark:text-red-300">
                          Sin Rebaje
                        </span>
                      )}
                      {o.wasRounded && (
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-sky-100 dark:bg-sky-950/50 text-sky-700 dark:text-sky-300">
                          Decimal corr.
                        </span>
                      )}
                      {!o.isManual && o.rebajado === "SI" && !o.wasRounded && (
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300">
                          OK
                        </span>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {totalOrderPages > 1 && (
          <div className="flex items-center justify-between pt-4 text-xs text-[#64748b] print:hidden">
            <span>
              Página {orderPage} de {totalOrderPages}
            </span>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                disabled={orderPage <= 1}
                onClick={() => setOrderPage((p) => Math.max(1, p - 1))}
                className="px-3 py-1 rounded-full border border-[#e2e8f0] dark:border-[#1e293b] font-semibold disabled:opacity-40 cursor-pointer"
              >
                Anterior
              </button>
              <button
                type="button"
                disabled={orderPage >= totalOrderPages}
                onClick={() => setOrderPage((p) => Math.min(totalOrderPages, p + 1))}
                className="px-3 py-1 rounded-full border border-[#e2e8f0] dark:border-[#1e293b] font-semibold disabled:opacity-40 cursor-pointer"
              >
                Siguiente
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
