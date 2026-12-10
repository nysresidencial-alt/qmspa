import * as XLSX from "xlsx";

// ============================================================================
// QM Oil Analytics & Audit Engine (Gestión Taller CSV Parser & Cross-Auditor)
// ============================================================================

export type CsvKind = "productos" | "movimientos" | "gastos" | "unknown";
export type TimeGranularity = "daily" | "weekly" | "monthly" | "yearly";

export interface RawCsvTable {
  headers: string[];
  rows: Record<string, string>[];
}

export interface OilProductSummary {
  code: string;
  name: string;
  cleanName: string;
  viscosity: string;
  oilBrand: string;
  category: "motor_barril" | "motor_bidon" | "transmision" | "otro";
  isBarrel208: boolean;
  stockActual: number;
  stockCritico: number;
  stockAjustadoPorFugas: number;
  fugasLitrosNoRebajados: number;
  unitCostCatalog: number;
  unitSaleCatalog: number;
  // Restock info
  hasRestockInPeriod: boolean;
  restockCount: number;
  lastRestockDate: string | null;
  lastRestockIso: string | null;
  lastRestockTs: number | null;
  lastRestockQty: number;
  lastRestockInvoice: string | null;
  // Consumption SINCE last restock (or full period if no restock)
  kardexNetSinceRestock: number;
  kardexSalidasSinceRestock: number;
  kardexDevolucionesSinceRestock: number;
  otsCountSinceRestock: number;
  otsExactQtySinceRestock: number;
  otsRoundedQtySinceRestock: number;
  costSinceRestock: number;
  saleSinceRestock: number;
  marginSinceRestock: number;
  marginPctSinceRestock: number;
  daysSinceRestock: number;
  dailyRateSinceRestock: number;
  estimatedDaysLeft: number | null;
  // Full period totals
  kardexNetFull: number;
  otsCountFull: number;
  otsExactQtyFull: number;
  otsRoundedQtyFull: number;
  costFull: number;
  saleFull: number;
  marginFull: number;
  marginPctFull: number;
  discrepancyCountSinceRestock: number;
}

export interface BarrelCycleItem {
  oilCode: string;
  oilName: string;
  cycleNumber: number;
  startDate: string;
  startIso: string;
  endDate: string;
  endIso: string;
  invoice: string;
  loadedQty: number;
  consumedNet: number;
  salidasCount: number;
  days: number;
  dailyRate: number;
  isCurrent: boolean;
}

export interface OilMonthlyPoint {
  monthKey: string; // YYYY-MM
  monthLabel: string; // Ene 26
  oilCode: string;
  oilName: string;
  liters: number;
  ots: number;
  cost: number;
  sale: number;
  margin: number;
  avgUnitCost: number;
  avgUnitSale: number;
  marginPct: number;
}

export interface OilOrderRecord {
  id: string;
  folio: string;
  date: string; // DD-MM-YYYY
  dateIso: string; // YYYY-MM-DD
  ts: number;
  monthKey: string;
  client: string;
  plate: string;
  brand: string;
  model: string;
  year: string;
  code: string;
  rawName: string;
  cleanName: string;
  viscosity: string;
  oilBrand: string;
  category: OilProductSummary["category"];
  qtyColumn: number;
  exactQty: number;
  wasRounded: boolean;
  unitCost: number;
  totalCost: number;
  unitSale: number;
  totalSale: number;
  margin: number;
  rebajado: string;
  isManual: boolean;
  inSinceLastRestock: boolean;
  suspectedTargetCode: string | null;
}

export interface OilAuditIssue {
  id: string;
  severity: "critical" | "warning" | "info";
  type: "manual_typo" | "not_deducted" | "rounding_bug" | "negative_stock" | "catalog_unit_error";
  title: string;
  detail: string;
  folio?: string;
  date?: string;
  code?: string;
  impactLiters?: number;
  impactMoney?: number;
}

export interface OilAnalyticsReport {
  isDemo: boolean;
  loadedFiles: {
    productos?: string;
    movimientos?: string;
    gastos?: string;
  };
  dateRange: {
    from: string;
    to: string;
    fromIso: string;
    toIso: string;
    totalDays: number;
  };
  oils: OilProductSummary[];
  barrelCycles: BarrelCycleItem[];
  monthlySeries: OilMonthlyPoint[];
  orders: OilOrderRecord[];
  auditIssues: OilAuditIssue[];
  summary: {
    totalActiveOils: number;
    totalLitersSinceRestock: number;
    totalLitersFullPeriod: number;
    totalSaleSinceRestock: number;
    totalCostSinceRestock: number;
    totalSaleFullPeriod: number;
    totalCostFullPeriod: number;
    totalManualEntries: number;
    totalNotDeductedLiters: number;
    totalRoundingInflationLiters: number;
    totalNotDeductedRows: number;
    totalRoundingRows: number;
  };
}

export interface EvolutionBucket {
  bucketKey: string;
  label: string;
  liters: number;
  prevLiters: number | null;
  ots: number;
  prevOts: number | null;
  cost: number;
  sale: number;
  vehicles: number;
}

export interface PeriodComparisonMetrics {
  hasComparison: boolean;
  comparisonLabel: string;
  currentLiters: number;
  previousLiters: number | null;
  litersDeltaPct: number | null;
  currentCost: number;
  previousCost: number | null;
  costDeltaPct: number | null;
  currentSale: number;
  previousSale: number | null;
  saleDeltaPct: number | null;
  currentOts: number;
  previousOts: number | null;
  otsDeltaPct: number | null;
  currentVehicles: number;
  previousVehicles: number | null;
  vehiclesDeltaPct: number | null;
  currentAvgPerChange: number;
  previousAvgPerChange: number | null;
  avgDeltaPct: number | null;
}

// ============================================================================
// Parsing helpers (Chilean CSV format: semicolon, dot thousands, comma decimal)
// ============================================================================

export function parseChileanNumber(s: string | number | undefined | null): number {
  if (typeof s === "number") return isNaN(s) ? 0 : s;
  if (!s) return 0;
  const trimmed = String(s).trim().replace(/\$/g, "").replace(/\s/g, "");
  if (!trimmed) return 0;
  if (/e[+-]?\d+$/i.test(trimmed)) {
    const n = parseFloat(trimmed.replace(",", "."));
    return isNaN(n) ? 0 : n;
  }
  if (trimmed.includes(".") && trimmed.includes(",")) {
    const n = parseFloat(trimmed.replace(/\./g, "").replace(",", "."));
    return isNaN(n) ? 0 : n;
  }
  if (trimmed.includes(",")) {
    const n = parseFloat(trimmed.replace(",", "."));
    return isNaN(n) ? 0 : n;
  }
  if (/^-?\d{1,3}(\.\d{3})+$/.test(trimmed)) {
    const n = parseFloat(trimmed.replace(/\./g, ""));
    return isNaN(n) ? 0 : n;
  }
  const n = parseFloat(trimmed);
  return isNaN(n) ? 0 : n;
}

export function parseChileanDate(
  str: string
): { ts: number; dateOnly: string; dateIso: string; monthKey: string } | null {
  if (!str) return null;
  const m = str.trim().match(/(\d{2})[-/](\d{2})[-/](\d{4})(?:\s*[-T ]\s*(\d{2}):(\d{2}))?/);
  if (!m) return null;
  const [, dd, mm, yyyy, hh = "00", min = "00"] = m;
  const d = new Date(`${yyyy}-${mm}-${dd}T${hh}:${min}:00`);
  if (isNaN(d.getTime())) return null;
  return {
    ts: d.getTime(),
    dateOnly: `${dd}-${mm}-${yyyy}`,
    dateIso: `${yyyy}-${mm}-${dd}`,
    monthKey: `${yyyy}-${mm}`,
  };
}

const MONTH_SHORT_ES = ["Ene", "Feb", "Mar", "Abr", "May", "Jun", "Jul", "Ago", "Sep", "Oct", "Nov", "Dic"];

export function formatMonthLabel(monthKey: string): string {
  const [y, m] = monthKey.split("-");
  const idx = Number(m) - 1;
  if (idx < 0 || idx > 11) return monthKey;
  return `${MONTH_SHORT_ES[idx]} ${y.slice(-2)}`;
}

export function parseSemicolonCsvText(rawText: string): RawCsvTable {
  const cleaned = rawText.replace(/^\uFEFF/, "");
  const lines = cleaned.split(/\r?\n/).filter((l) => l.trim().length > 0);
  if (lines.length === 0) return { headers: [], rows: [] };

  const firstLine = lines[0];
  const semiCount = (firstLine.match(/;/g) || []).length;
  const commaCount = (firstLine.match(/,/g) || []).length;
  const delim = semiCount >= commaCount ? ";" : ",";

  const headers = firstLine.split(delim).map((h) => h.trim());
  const rows: Record<string, string>[] = [];

  for (let i = 1; i < lines.length; i++) {
    const cols = lines[i].split(delim);
    const obj: Record<string, string> = {};
    for (let c = 0; c < headers.length; c++) {
      obj[headers[c]] = (cols[c] ?? "").trim();
    }
    rows.push(obj);
  }
  return { headers, rows };
}

export function detectCsvKind(headers: string[]): CsvKind {
  const norm = headers.map((h) =>
    h
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .trim()
  );
  const has = (needle: string) => norm.some((h) => h.includes(needle));

  if (has("codigo producto") && has("stock actual")) return "productos";
  if (has("tipo mov") && has("cant. mov")) return "movimientos";
  if (has("folio") && has("patente") && has("total costo")) return "gastos";
  return "unknown";
}

// ============================================================================
// Oil detection, viscosity & oil brand extraction
// ============================================================================

const OIL_INCLUDE_REGEX =
  /(aceit|aciete|acite|aseite|mobil|modil|valvoline|shell\s*helix|castrol|motul|liqui\s*moly|total\s+\d|quartz|dexron|5w\s*-?\s*30|5w\s*-?\s*40|10w\s*-?\s*40|15w\s*-?\s*40|0w\s*-?\s*20|0w\s*-?\s*30|0w\s*-?\s*40|5w\s*-?\s*20|20w\s*-?\s*50|75w\s*-?\s*90|75w\s*-?\s*80|80w\s*-?\s*90|85w\s*-?\s*140|\batf\b|cvtf|208\s*lt|208lt)/i;

const OIL_EXCLUDE_REGEX =
  /(filtro|f\.\s*aceite|f\.\s*elem|elemento\s*(filtrante|aceite)|bomba|cadena|tensor|guia|enfriador|sensor|tapon|tapón|empaquetadura|junta|carter|cárter|reten|retén|manguera|varilla|switch|bulbo|tapa|radiador|tubo|deslizante|neumatico|parabrisa|petroleo|diesel|refrigerante|coolant|aditivo|grasa|tambor\s*(de\s*)?freno|rectific|abrazadera|ampolleta|pastilla|disco|correa)/i;

function isRealOil(name: string, code: string, tipo = ""): boolean {
  const combined = `${code} ${name}`.trim();
  if (OIL_EXCLUDE_REGEX.test(name)) return false;
  if (OIL_EXCLUDE_REGEX.test(combined) && !/aceite/i.test(name)) return false;
  if (OIL_INCLUDE_REGEX.test(combined)) return true;
  if (/lubricante/i.test(tipo) && !OIL_EXCLUDE_REGEX.test(name)) return true;
  return false;
}

function cleanOilDisplayName(raw: string): string {
  return raw.replace(/\s+/g, " ").trim();
}

export function extractViscosity(name: string, code: string): string {
  const txt = `${code} ${name}`.toUpperCase();
  const sae = txt.match(/\b(\d{1,2}W)\s*-?\s*(\d{2,3})\b/);
  if (sae) return `${sae[1]}-${sae[2]}`;
  if (/DEXRON/i.test(txt)) return "DEXRON III";
  if (/\bATF\b/i.test(txt)) return "ATF";
  if (/\bCVT/i.test(txt)) return "CVT";
  if (/TRANSFERENCIA/i.test(txt)) return "Transferencia";
  if (/DIFERENCIAL/i.test(txt)) return "Diferencial";
  if (/CAJA/i.test(txt)) return "Transmisión";
  return "Otra";
}

export function extractOilBrand(name: string, code: string): string {
  const txt = `${code} ${name}`.toUpperCase();
  if (/MOBIL|MODIL/.test(txt)) return "Mobil";
  if (/VALVOLINE/.test(txt)) return "Valvoline";
  if (/\bTOTAL\b|QUARTZ/.test(txt)) return "Total";
  if (/SHELL|HELIX/.test(txt)) return "Shell";
  if (/CASTROL/.test(txt)) return "Castrol";
  if (/LIQUI\s*MOLY/.test(txt)) return "Liqui Moly";
  if (/MOTUL/.test(txt)) return "Motul";
  return "Genérico / Taller";
}

function classifyOil(name: string, code: string): {
  category: OilProductSummary["category"];
  isBarrel208: boolean;
} {
  const upper = `${code} ${name}`.toUpperCase();
  const isBarrel208 =
    upper.includes("208LT") ||
    upper.includes("208 LT") ||
    upper.includes("TAMBOR") ||
    code === "100115126" ||
    code === "105828";
  if (/(75W|80W|85W|ATF|DEXRON|CVT|CAJA|DIFERENCIAL|HIDRAULICO|TRANSFERENCIA)/i.test(upper)) {
    return { category: "transmision", isBarrel208: false };
  }
  if (isBarrel208) return { category: "motor_barril", isBarrel208: true };
  if (/(4LT|5LT|4L|5L|1LT|BIDON|ESP)/i.test(upper)) {
    return { category: "motor_bidon", isBarrel208: false };
  }
  if (/(5W|10W|15W|0W|20W|MOTOR)/i.test(upper)) {
    return { category: "motor_bidon", isBarrel208: false };
  }
  return { category: "otro", isBarrel208: false };
}

function guessSuspectedOilCode(manualName: string, unitSale: number, unitCost: number): string | null {
  const u = manualName.toUpperCase();
  if (/(5W\s*-?\s*30).*(MODIL|MOBIL)/i.test(u) || (u.includes("5W30") && Math.abs(unitSale - 8556) < 200)) {
    return "105828";
  }
  if (/(75W\s*-?\s*90)/i.test(u) || (u.includes("CAJA") && (unitCost === 9663 || unitCost === 6722))) {
    return "75W90";
  }
  if (u.includes("10W40") && u.includes("VALVO")) return "100115126";
  return null;
}

// ============================================================================
// Core Cross-Analysis Builder
// ============================================================================

export function buildOilAnalyticsReport(input: {
  productos?: { fileName: string; table: RawCsvTable };
  movimientos?: { fileName: string; table: RawCsvTable };
  gastos?: { fileName: string; table: RawCsvTable };
}): OilAnalyticsReport {
  const prodRows = input.productos?.table.rows || [];
  const movRows = input.movimientos?.table.rows || [];
  const gastoRows = input.gastos?.table.rows || [];

  const prodByCode = new Map<string, Record<string, string>>();
  const oilProductCodes = new Set<string>();

  for (const p of prodRows) {
    const code = (p["Código Producto"] || "").trim();
    if (!code) continue;
    prodByCode.set(code, p);
    const name = p["Nombre"] || "";
    const tipo = p["Tipo"] || "";
    if (isRealOil(name, code, tipo)) {
      oilProductCodes.add(code);
    }
  }

  let minTs = Infinity;
  let maxTs = -Infinity;
  let minDateStr = "";
  let maxDateStr = "";
  let minIso = "";
  let maxIso = "";
  const registerTs = (parsed: { ts: number; dateOnly: string; dateIso: string } | null) => {
    if (!parsed) return;
    if (parsed.ts < minTs) {
      minTs = parsed.ts;
      minDateStr = parsed.dateOnly;
      minIso = parsed.dateIso;
    }
    if (parsed.ts > maxTs) {
      maxTs = parsed.ts;
      maxDateStr = parsed.dateOnly;
      maxIso = parsed.dateIso;
    }
  };

  interface ParsedMov {
    id: number;
    ts: number;
    dateOnly: string;
    dateIso: string;
    monthKey: string;
    tipo: "ENTRADA" | "SALIDA";
    code: string;
    name: string;
    qty: number;
    obs: string;
    isPurchase: boolean;
    isOtReturn: boolean;
    folio: string | null;
    invoice: string | null;
  }

  const oilMovs: ParsedMov[] = [];
  for (const m of movRows) {
    const parsedDate = parseChileanDate(m["Fecha"] || "");
    registerTs(parsedDate);
    if (!parsedDate) continue;

    const code = (m["Cod Producto"] || "").trim();
    const prod = prodByCode.get(code);
    const name = prod?.["Nombre"] || m["Nombre Producto"] || "";
    const tipoProd = prod?.["Tipo"] || "";

    if (!oilProductCodes.has(code) && !isRealOil(name, code, tipoProd)) continue;
    oilProductCodes.add(code);

    const tipoMov = (m["Tipo Mov."] || "").toUpperCase() === "ENTRADA" ? "ENTRADA" : "SALIDA";
    const obs = m["Observaciones"] || "";
    const isOtReturn =
      tipoMov === "ENTRADA" &&
      (/ELIMINACI[ÓO]N\s+DE\s+PRODUCTO\s+EN\s+ORDEN/i.test(obs) || /ANULACI/i.test(obs));
    const isPurchase = tipoMov === "ENTRADA" && !isOtReturn;
    const folioMatch = obs.match(/ORDEN\s*N°?\s*(\d+)/i);
    const invMatch = obs.match(/FACTURA\s+COMPRA\s*N°?\s*(\d+)/i);

    oilMovs.push({
      id: Number(m["ID"]) || 0,
      ts: parsedDate.ts,
      dateOnly: parsedDate.dateOnly,
      dateIso: parsedDate.dateIso,
      monthKey: parsedDate.monthKey,
      tipo: tipoMov,
      code,
      name: cleanOilDisplayName(name || code),
      qty: parseChileanNumber(m["Cant. Mov."]),
      obs,
      isPurchase,
      isOtReturn,
      folio: folioMatch ? folioMatch[1] : null,
      invoice: invMatch ? invMatch[1] : null,
    });
  }

  oilMovs.sort((a, b) => a.ts - b.ts || a.id - b.id);

  const oilOrders: OilOrderRecord[] = [];
  let rowIdx = 0;

  for (const g of gastoRows) {
    rowIdx++;
    const parsedDate = parseChileanDate(g["Fecha"] || g["Fecha "] || "");
    registerTs(parsedDate);
    if (!parsedDate) continue;

    const code = (g["Cod. Producto"] || "").trim();
    const rawName = (g["Nombre Producto"] || "").trim();
    const prod = prodByCode.get(code);
    const isManual = code === "" || code === "0";

    const matchesByCode = !isManual && oilProductCodes.has(code);
    const matchesByName = isRealOil(rawName, code, prod?.["Tipo"] || "");
    if (!matchesByCode && !matchesByName) continue;

    if (!isManual) oilProductCodes.add(code);

    const qtyColumn = parseChileanNumber(g["Cantidad"]);
    const unitCost = parseChileanNumber(g["Valor Costo"]);
    const totalCost = parseChileanNumber(g["Total Costo"]);
    const unitSale = parseChileanNumber(g["Valor Venta"]);
    const totalSale = parseChileanNumber(g["Total Venta"]);

    let exactQty = qtyColumn;
    let wasRounded = false;
    if (unitCost > 10 && totalCost > 0) {
      const implied = totalCost / unitCost;
      if (Math.abs(implied - qtyColumn) > 0.02 && Math.abs(implied - qtyColumn) < 1.0) {
        exactQty = Math.round(implied * 100) / 100;
        wasRounded = true;
      }
    }

    const suspectedTargetCode = isManual
      ? guessSuspectedOilCode(rawName, unitSale, unitCost)
      : null;

    const displayName = cleanOilDisplayName(prod?.["Nombre"] || rawName);
    const { category } = classifyOil(displayName, isManual ? suspectedTargetCode || "0" : code);

    oilOrders.push({
      id: `${g["Folio"] || "X"}-${code || "0"}-${rowIdx}`,
      folio: (g["Folio"] || "").trim(),
      date: parsedDate.dateOnly,
      dateIso: parsedDate.dateIso,
      ts: parsedDate.ts,
      monthKey: parsedDate.monthKey,
      client: (g["Cliente"] || "").trim(),
      plate: (g["Patente"] || "").trim().toUpperCase(),
      brand: (g["Marca"] || "").trim().toUpperCase() || "SIN MARCA",
      model: (g["Modelo"] || "").trim(),
      year: (g["Año"] || "").trim(),
      code: isManual ? "0" : code,
      rawName,
      cleanName: displayName,
      viscosity: extractViscosity(displayName, isManual ? "" : code),
      oilBrand: extractOilBrand(displayName, isManual ? "" : code),
      category,
      qtyColumn,
      exactQty,
      wasRounded,
      unitCost,
      totalCost,
      unitSale,
      totalSale,
      margin: totalSale - totalCost,
      rebajado: (g["Rebajado"] || "SI").trim().toUpperCase(),
      isManual,
      inSinceLastRestock: false,
      suspectedTargetCode,
    });
  }

  oilOrders.sort((a, b) => b.ts - a.ts);

  if (minTs === Infinity) {
    const now = new Date();
    minTs = now.getTime();
    maxTs = now.getTime();
    minDateStr = "-";
    maxDateStr = "-";
    minIso = now.toISOString().slice(0, 10);
    maxIso = minIso;
  }
  const totalDays = Math.max(1, Math.round((maxTs - minTs) / (1000 * 60 * 60 * 24)));

  const oils: OilProductSummary[] = [];
  const barrelCycles: BarrelCycleItem[] = [];
  const auditIssues: OilAuditIssue[] = [];

  for (const code of oilProductCodes) {
    const prod = prodByCode.get(code);
    if (!prod) continue;
    const cost = parseChileanNumber(prod["Valor Costo"]);
    const sale = parseChileanNumber(prod["Valor Venta"]);
    if (cost >= 200000 && sale <= 10) {
      auditIssues.push({
        id: `cat-unit-${code}`,
        severity: "warning",
        type: "catalog_unit_error",
        code,
        title: `Unidad de costo mal configurada (${code})`,
        detail: `"${cleanOilDisplayName(prod["Nombre"] || "")}" tiene Valor Costo $${Math.round(cost).toLocaleString("es-CL")} (precio tambor completo) y Valor Venta $${Math.round(sale).toLocaleString("es-CL")}. Si se rebaja por litro, distorsionará los costos.`,
      });
    }
  }

  const leakageByCode = new Map<string, number>();

  for (const ord of oilOrders) {
    if (ord.isManual) {
      if (ord.suspectedTargetCode) {
        leakageByCode.set(
          ord.suspectedTargetCode,
          (leakageByCode.get(ord.suspectedTargetCode) || 0) + ord.exactQty
        );
      }
      const isZeroCost = ord.unitCost <= 10;
      const isZeroMargin = Math.abs(ord.totalSale - ord.totalCost) < 5 && ord.totalSale > 0;
      auditIssues.push({
        id: `manual-${ord.id}`,
        severity: ord.suspectedTargetCode || isZeroCost ? "critical" : "warning",
        type: "manual_typo",
        folio: ord.folio,
        date: ord.date,
        code: ord.suspectedTargetCode || "0",
        impactLiters: ord.exactQty,
        impactMoney: ord.totalSale,
        title: `Aceite digitado a mano (Cod = 0): "${ord.rawName}"`,
        detail: [
          `OT ${ord.folio} (${ord.date}, ${ord.brand} ${ord.model}). Cant: ${ord.exactQty}.`,
          ord.suspectedTargetCode
            ? `Correspondería al código ${ord.suspectedTargetCode} y no se descontó del stock.`
            : "No figura en inventario ni en Kardex.",
          isZeroCost ? `Costo unitario anómalo ($${ord.unitCost}).` : "",
          isZeroMargin ? "Vendido al costo exacto (0% margen)." : "",
        ]
          .filter(Boolean)
          .join(" "),
      });
    } else if (ord.rebajado !== "SI") {
      leakageByCode.set(ord.code, (leakageByCode.get(ord.code) || 0) + ord.exactQty);
      auditIssues.push({
        id: `noreb-${ord.id}`,
        severity: "critical",
        type: "not_deducted",
        folio: ord.folio,
        date: ord.date,
        code: ord.code,
        impactLiters: ord.exactQty,
        impactMoney: ord.totalSale,
        title: `Salida cobrada sin rebaje de bodega (Rebajado = ${ord.rebajado})`,
        detail: `OT ${ord.folio} (${ord.date}, ${ord.brand} ${ord.model}): ${ord.exactQty} L de "${ord.cleanName}" vendidos en $${Math.round(ord.totalSale).toLocaleString("es-CL")} sin rebaja en Kardex.`,
      });
    }
  }

  for (const code of oilProductCodes) {
    const movs = oilMovs.filter((m) => m.code === code);
    const ords = oilOrders.filter((o) => !o.isManual && o.code === code);

    if (movs.length === 0 && ords.length === 0) continue;

    const prod = prodByCode.get(code);
    const rawName = prod?.["Nombre"] || movs[0]?.name || ords[0]?.rawName || code;
    const cleanName = cleanOilDisplayName(rawName);
    const { category, isBarrel208 } = classifyOil(cleanName, code);

    const stockActual = prod ? parseChileanNumber(prod["Stock Actual"]) : 0;
    const stockCritico = prod ? parseChileanNumber(prod["Stock Crítico"]) : 0;
    const unitCostCatalog = prod ? parseChileanNumber(prod["Valor Costo"]) : 0;
    const unitSaleCatalog = prod ? parseChileanNumber(prod["Valor Venta"]) : 0;

    const purchaseIndices: number[] = [];
    movs.forEach((m, i) => {
      if (m.isPurchase) purchaseIndices.push(i);
    });

    if (purchaseIndices.length > 0 && (isBarrel208 || movs[purchaseIndices[0]].qty >= 50)) {
      purchaseIndices.forEach((pIdx, idx) => {
        const startMov = movs[pIdx];
        const isCurrent = idx === purchaseIndices.length - 1;
        const endIdx = isCurrent ? movs.length : purchaseIndices[idx + 1];
        const endTs = isCurrent ? maxTs : movs[endIdx].ts;
        const endDateStr = isCurrent ? maxDateStr : movs[endIdx].dateOnly;
        const endIsoStr = isCurrent ? maxIso : movs[endIdx].dateIso;

        const slice = movs.slice(pIdx + 1, endIdx);
        let sal = 0;
        let dev = 0;
        let salCount = 0;
        for (const sm of slice) {
          if (sm.tipo === "SALIDA") {
            sal += sm.qty;
            salCount++;
          } else if (sm.isOtReturn) {
            dev += sm.qty;
          }
        }
        const net = Math.round((sal - dev) * 100) / 100;
        const days = Math.max(1, Math.round((endTs - startMov.ts) / (1000 * 60 * 60 * 24)));
        barrelCycles.push({
          oilCode: code,
          oilName: cleanName,
          cycleNumber: idx + 1,
          startDate: startMov.dateOnly,
          startIso: startMov.dateIso,
          endDate: endDateStr,
          endIso: endIsoStr,
          invoice: startMov.invoice || "-",
          loadedQty: startMov.qty,
          consumedNet: net,
          salidasCount: salCount,
          days,
          dailyRate: Math.round((net / days) * 100) / 100,
          isCurrent,
        });
      });
    }

    const hasRestock = purchaseIndices.length > 0;
    const lastPurchaseIdx = hasRestock ? purchaseIndices[purchaseIndices.length - 1] : -1;
    const lastRestockMov = hasRestock ? movs[lastPurchaseIdx] : null;

    const calcKardex = (list: ParsedMov[]) => {
      let sal = 0;
      let dev = 0;
      const byFolio = new Map<string, number>();
      for (const m of list) {
        if (m.tipo === "SALIDA") {
          sal += m.qty;
          if (m.folio) byFolio.set(m.folio, (byFolio.get(m.folio) || 0) + m.qty);
        } else if (m.isOtReturn) {
          dev += m.qty;
          if (m.folio) byFolio.set(m.folio, (byFolio.get(m.folio) || 0) - m.qty);
        }
      }
      return {
        sal: Math.round(sal * 100) / 100,
        dev: Math.round(dev * 100) / 100,
        net: Math.round((sal - dev) * 100) / 100,
        byFolio,
      };
    };

    const kFull = calcKardex(movs);
    const movsSinceRestock = hasRestock ? movs.slice(lastPurchaseIdx + 1) : movs;
    const kSince = calcKardex(movsSinceRestock);

    const restockDayStart = lastRestockMov
      ? parseChileanDate(lastRestockMov.dateOnly)?.ts || lastRestockMov.ts
      : minTs;

    const ordsSince: OilOrderRecord[] = [];
    for (const o of ords) {
      if (!hasRestock || o.ts >= restockDayStart) {
        o.inSinceLastRestock = true;
        ordsSince.push(o);
      }
    }

    const sumOrders = (list: OilOrderRecord[]) => {
      let exact = 0;
      let rounded = 0;
      let cost = 0;
      let sale = 0;
      const byFolio = new Map<string, number>();
      for (const o of list) {
        exact += o.exactQty;
        rounded += o.qtyColumn;
        cost += o.totalCost;
        sale += o.totalSale;
        byFolio.set(o.folio, (byFolio.get(o.folio) || 0) + o.exactQty);
      }
      return {
        exact: Math.round(exact * 100) / 100,
        rounded: Math.round(rounded * 100) / 100,
        cost: Math.round(cost),
        sale: Math.round(sale),
        margin: Math.round(sale - cost),
        marginPct: sale > 0 ? Math.round(((sale - cost) / sale) * 1000) / 10 : 0,
        byFolio,
      };
    };

    const oFull = sumOrders(ords);
    const oSince = sumOrders(ordsSince);

    let discrepancyCountSinceRestock = 0;
    if (movs.length > 0 && ords.length > 0) {
      const allFolios = new Set([...kSince.byFolio.keys(), ...oSince.byFolio.keys()]);
      for (const f of allFolios) {
        const kv = kSince.byFolio.get(f) || 0;
        const ov = oSince.byFolio.get(f) || 0;
        if (Math.abs(kv - ov) > 0.05) discrepancyCountSinceRestock++;
      }
    }

    const daysSinceRestock = lastRestockMov
      ? Math.max(1, Math.round((maxTs - lastRestockMov.ts) / (1000 * 60 * 60 * 24)))
      : totalDays;
    const primaryConsumptionSince = kSince.net > 0 ? kSince.net : oSince.exact;
    const dailyRate = Math.round((primaryConsumptionSince / daysSinceRestock) * 100) / 100;

    const fugas = Math.round((leakageByCode.get(code) || 0) * 100) / 100;
    const stockAjustado = Math.round((stockActual - fugas) * 100) / 100;

    const estimatedDaysLeft =
      dailyRate > 0 && stockActual > 0 ? Math.max(0, Math.round(stockActual / dailyRate)) : null;

    if (stockActual < 0) {
      auditIssues.push({
        id: `neg-stock-${code}`,
        severity: "warning",
        type: "negative_stock",
        code,
        impactLiters: Math.abs(stockActual),
        title: `Stock negativo en bodega (${code}): ${stockActual}`,
        detail: `"${cleanName}" registra stock ${stockActual} en productos.csv. Faltan ingresos de compra o ajuste de inventario inicial.`,
      });
    }

    oils.push({
      code,
      name: rawName,
      cleanName,
      viscosity: extractViscosity(cleanName, code),
      oilBrand: extractOilBrand(cleanName, code),
      category,
      isBarrel208,
      stockActual,
      stockCritico,
      stockAjustadoPorFugas: stockAjustado,
      fugasLitrosNoRebajados: fugas,
      unitCostCatalog,
      unitSaleCatalog,
      hasRestockInPeriod: hasRestock,
      restockCount: purchaseIndices.length,
      lastRestockDate: lastRestockMov?.dateOnly || null,
      lastRestockIso: lastRestockMov?.dateIso || null,
      lastRestockTs: lastRestockMov?.ts || null,
      lastRestockQty: lastRestockMov?.qty || 0,
      lastRestockInvoice: lastRestockMov?.invoice || null,
      kardexNetSinceRestock: kSince.net,
      kardexSalidasSinceRestock: kSince.sal,
      kardexDevolucionesSinceRestock: kSince.dev,
      otsCountSinceRestock: ordsSince.length,
      otsExactQtySinceRestock: oSince.exact,
      otsRoundedQtySinceRestock: oSince.rounded,
      costSinceRestock: oSince.cost,
      saleSinceRestock: oSince.sale,
      marginSinceRestock: oSince.margin,
      marginPctSinceRestock: oSince.marginPct,
      daysSinceRestock,
      dailyRateSinceRestock: dailyRate,
      estimatedDaysLeft,
      kardexNetFull: kFull.net,
      otsCountFull: ords.length,
      otsExactQtyFull: oFull.exact,
      otsRoundedQtyFull: oFull.rounded,
      costFull: oFull.cost,
      saleFull: oFull.sale,
      marginFull: oFull.margin,
      marginPctFull: oFull.marginPct,
      discrepancyCountSinceRestock,
    });
  }

  oils.sort((a, b) => {
    if (a.isBarrel208 !== b.isBarrel208) return a.isBarrel208 ? -1 : 1;
    return b.otsExactQtyFull - a.otsExactQtyFull;
  });

  const roundedOrders = oilOrders.filter((o) => o.wasRounded);
  const roundingInflation =
    Math.round(roundedOrders.reduce((acc, o) => acc + (o.qtyColumn - o.exactQty), 0) * 100) / 100;
  if (roundedOrders.length > 0) {
    auditIssues.push({
      id: "rounding-summary",
      severity: "info",
      type: "rounding_bug",
      impactLiters: roundingInflation,
      title: `Redondeo de decimales en gastos.csv (${roundedOrders.length} OTs corregidas)`,
      detail: `Gestión Taller redondea a entero la columna Cantidad en gastos.csv, generando una diferencia acumulada de ${roundingInflation >= 0 ? "+" : ""}${roundingInflation} L. Este reporte reconstruye automáticamente el decimal real usando Total Costo / Valor Costo.`,
    });
  }

  const monthOilMap = new Map<
    string,
    {
      monthKey: string;
      oilCode: string;
      oilName: string;
      liters: number;
      ots: number;
      cost: number;
      sale: number;
      unitCostSum: number;
      unitSaleSum: number;
      unitCount: number;
    }
  >();

  for (const ord of oilOrders) {
    const k = `${ord.monthKey}||${ord.code}`;
    const existing = monthOilMap.get(k);
    if (!existing) {
      monthOilMap.set(k, {
        monthKey: ord.monthKey,
        oilCode: ord.code,
        oilName: ord.isManual ? "Manuales (Cod = 0)" : ord.cleanName,
        liters: ord.exactQty,
        ots: 1,
        cost: ord.totalCost,
        sale: ord.totalSale,
        unitCostSum: ord.unitCost > 10 ? ord.unitCost : 0,
        unitSaleSum: ord.unitSale > 10 ? ord.unitSale : 0,
        unitCount: ord.unitCost > 10 ? 1 : 0,
      });
    } else {
      existing.liters += ord.exactQty;
      existing.ots += 1;
      existing.cost += ord.totalCost;
      existing.sale += ord.totalSale;
      if (ord.unitCost > 10) {
        existing.unitCostSum += ord.unitCost;
        existing.unitSaleSum += ord.unitSale;
        existing.unitCount += 1;
      }
    }
  }

  const monthlySeries: OilMonthlyPoint[] = Array.from(monthOilMap.values())
    .sort((a, b) => a.monthKey.localeCompare(b.monthKey))
    .map((m) => ({
      monthKey: m.monthKey,
      monthLabel: formatMonthLabel(m.monthKey),
      oilCode: m.oilCode,
      oilName: m.oilName,
      liters: Math.round(m.liters * 100) / 100,
      ots: m.ots,
      cost: Math.round(m.cost),
      sale: Math.round(m.sale),
      margin: Math.round(m.sale - m.cost),
      avgUnitCost: m.unitCount > 0 ? Math.round(m.unitCostSum / m.unitCount) : 0,
      avgUnitSale: m.unitCount > 0 ? Math.round(m.unitSaleSum / m.unitCount) : 0,
      marginPct: m.sale > 0 ? Math.round(((m.sale - m.cost) / m.sale) * 1000) / 10 : 0,
    }));

  const manualOrders = oilOrders.filter((o) => o.isManual);
  const notDeductedOrders = oilOrders.filter((o) => !o.isManual && o.rebajado !== "SI");
  const totalNotDeductedLiters =
    Math.round(
      (notDeductedOrders.reduce((s, o) => s + o.exactQty, 0) +
        manualOrders
          .filter((o) => o.suspectedTargetCode !== null)
          .reduce((s, o) => s + o.exactQty, 0)) *
        100
    ) / 100;

  return {
    isDemo: false,
    loadedFiles: {
      productos: input.productos?.fileName,
      movimientos: input.movimientos?.fileName,
      gastos: input.gastos?.fileName,
    },
    dateRange: {
      from: minDateStr,
      to: maxDateStr,
      fromIso: minIso,
      toIso: maxIso,
      totalDays,
    },
    oils,
    barrelCycles,
    monthlySeries,
    orders: oilOrders,
    auditIssues,
    summary: {
      totalActiveOils: oils.length,
      totalLitersSinceRestock:
        Math.round(oils.reduce((s, o) => s + (o.kardexNetSinceRestock || o.otsExactQtySinceRestock), 0) * 100) /
        100,
      totalLitersFullPeriod:
        Math.round(oils.reduce((s, o) => s + (o.otsExactQtyFull || o.kardexNetFull), 0) * 100) / 100,
      totalSaleSinceRestock: oils.reduce((s, o) => s + o.saleSinceRestock, 0),
      totalCostSinceRestock: oils.reduce((s, o) => s + o.costSinceRestock, 0),
      totalSaleFullPeriod: oils.reduce((s, o) => s + o.saleFull, 0),
      totalCostFullPeriod: oils.reduce((s, o) => s + o.costFull, 0),
      totalManualEntries: manualOrders.length,
      totalNotDeductedLiters,
      totalRoundingInflationLiters: roundingInflation,
      totalNotDeductedRows: notDeductedOrders.length,
      totalRoundingRows: roundedOrders.length,
    },
  };
}

// ============================================================================
// Granularity Grouping & Real Period-over-Period Comparison Helpers
// ============================================================================

function getIsoWeekKey(dateIso: string): { key: string; label: string } {
  const d = new Date(`${dateIso}T12:00:00`);
  const dayNum = d.getDay() || 7;
  const monday = new Date(d);
  monday.setDate(d.getDate() - dayNum + 1);
  const yyyy = monday.getFullYear();
  const mm = String(monday.getMonth() + 1).padStart(2, "0");
  const dd = String(monday.getDate()).padStart(2, "0");
  return {
    key: `${yyyy}-${mm}-${dd}`,
    label: `Sem ${dd}/${mm}`,
  };
}

export function buildEvolutionSeries(
  currentOrders: OilOrderRecord[],
  previousOrders: OilOrderRecord[],
  granularity: TimeGranularity,
  enableComparison: boolean
): EvolutionBucket[] {
  const bucketize = (orders: OilOrderRecord[]) => {
    const map = new Map<
      string,
      { key: string; label: string; liters: number; ots: number; cost: number; sale: number; plates: Set<string> }
    >();
    for (const o of orders) {
      let key = o.monthKey;
      let label = formatMonthLabel(o.monthKey);
      if (granularity === "daily") {
        key = o.dateIso;
        label = `${o.date.slice(0, 5)}`;
      } else if (granularity === "weekly") {
        const w = getIsoWeekKey(o.dateIso);
        key = w.key;
        label = w.label;
      } else if (granularity === "yearly") {
        key = o.dateIso.slice(0, 4);
        label = key;
      }
      const cur = map.get(key);
      if (!cur) {
        const plates = new Set<string>();
        if (o.plate) plates.add(o.plate);
        map.set(key, { key, label, liters: o.exactQty, ots: 1, cost: o.totalCost, sale: o.totalSale, plates });
      } else {
        cur.liters += o.exactQty;
        cur.ots += 1;
        cur.cost += o.totalCost;
        cur.sale += o.totalSale;
        if (o.plate) cur.plates.add(o.plate);
      }
    }
    return Array.from(map.values()).sort((a, b) => a.key.localeCompare(b.key));
  };

  const currBuckets = bucketize(currentOrders);
  const prevBuckets = enableComparison ? bucketize(previousOrders) : [];

  return currBuckets.map((b, idx) => {
    const prev = enableComparison && prevBuckets.length > 0 ? prevBuckets[idx] || null : null;
    return {
      bucketKey: b.key,
      label: b.label,
      liters: Math.round(b.liters * 100) / 100,
      prevLiters: prev ? Math.round(prev.liters * 100) / 100 : null,
      ots: b.ots,
      prevOts: prev ? prev.ots : null,
      cost: Math.round(b.cost),
      sale: Math.round(b.sale),
      vehicles: b.plates.size,
    };
  });
}

function calcPctDelta(current: number, previous: number | null): number | null {
  if (previous === null || previous <= 0) return null;
  return Math.round(((current - previous) / previous) * 1000) / 10;
}

export function computePeriodComparison(
  currentOrders: OilOrderRecord[],
  previousOrders: OilOrderRecord[],
  comparisonLabel: string
): PeriodComparisonMetrics {
  const summarize = (list: OilOrderRecord[]) => {
    const plates = new Set<string>();
    let liters = 0;
    let cost = 0;
    let sale = 0;
    for (const o of list) {
      liters += o.exactQty;
      cost += o.totalCost;
      sale += o.totalSale;
      if (o.plate) plates.add(o.plate);
    }
    const ots = list.length;
    return {
      liters: Math.round(liters * 100) / 100,
      cost: Math.round(cost),
      sale: Math.round(sale),
      ots,
      vehicles: plates.size,
      avg: ots > 0 ? Math.round((liters / ots) * 100) / 100 : 0,
    };
  };

  const cur = summarize(currentOrders);
  const hasPrev = previousOrders.length > 0;
  const prev = hasPrev ? summarize(previousOrders) : null;

  return {
    hasComparison: hasPrev,
    comparisonLabel,
    currentLiters: cur.liters,
    previousLiters: prev ? prev.liters : null,
    litersDeltaPct: calcPctDelta(cur.liters, prev ? prev.liters : null),
    currentCost: cur.cost,
    previousCost: prev ? prev.cost : null,
    costDeltaPct: calcPctDelta(cur.cost, prev ? prev.cost : null),
    currentSale: cur.sale,
    previousSale: prev ? prev.sale : null,
    saleDeltaPct: calcPctDelta(cur.sale, prev ? prev.sale : null),
    currentOts: cur.ots,
    previousOts: prev ? prev.ots : null,
    otsDeltaPct: calcPctDelta(cur.ots, prev ? prev.ots : null),
    currentVehicles: cur.vehicles,
    previousVehicles: prev ? prev.vehicles : null,
    vehiclesDeltaPct: calcPctDelta(cur.vehicles, prev ? prev.vehicles : null),
    currentAvgPerChange: cur.avg,
    previousAvgPerChange: prev ? prev.avg : null,
    avgDeltaPct: calcPctDelta(cur.avg, prev ? prev.avg : null),
  };
}

// ============================================================================
// Multi-sheet Executive Excel Exporter (.xlsx) + Clean CSV Exporter (.csv)
// ============================================================================

export function exportOilReportToExcel(
  report: OilAnalyticsReport,
  scope: "since_restock" | "full_period",
  filteredOrders?: OilOrderRecord[]
) {
  const wb = XLSX.utils.book_new();

  const kpiRows = [
    { Indicador: "Taller", Valor: "Quality Maule SpA — Telemetría y Reporte Gerencia BI" },
    {
      Indicador: "Modo de Análisis",
      Valor: scope === "since_restock" ? "Desde última carga de cada barril" : "Período completo cargado",
    },
    {
      Indicador: "Rango de Datos",
      Valor: `${report.dateRange.from} al ${report.dateRange.to} (${report.dateRange.totalDays} días)`,
    },
    { Indicador: "Aceites activos auditados", Valor: report.summary.totalActiveOils },
    {
      Indicador: "Litros / Unidades consumidas (ventana activa)",
      Valor: scope === "since_restock" ? report.summary.totalLitersSinceRestock : report.summary.totalLitersFullPeriod,
    },
    {
      Indicador: "Venta Total Aceites (CLP)",
      Valor: scope === "since_restock" ? report.summary.totalSaleSinceRestock : report.summary.totalSaleFullPeriod,
    },
    {
      Indicador: "Costo Total Aceites (CLP)",
      Valor: scope === "since_restock" ? report.summary.totalCostSinceRestock : report.summary.totalCostFullPeriod,
    },
    {
      Indicador: "Margen Bruto Aceites (CLP)",
      Valor:
        scope === "since_restock"
          ? report.summary.totalSaleSinceRestock - report.summary.totalCostSinceRestock
          : report.summary.totalSaleFullPeriod - report.summary.totalCostFullPeriod,
    },
    { Indicador: "Fugas detectadas sin rebaje de stock (L)", Valor: report.summary.totalNotDeductedLiters },
    { Indicador: "Aceites digitados a mano (Cod = 0)", Valor: report.summary.totalManualEntries },
    { Indicador: "OTs con redondeo de decimal corregido", Valor: report.summary.totalRoundingRows },
  ];
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(kpiRows), "Resumen_Ejecutivo");

  const oilRows = report.oils.map((o) => ({
    Codigo: o.code,
    Aceite: o.cleanName,
    Viscosidad: o.viscosity,
    Marca_Aceite: o.oilBrand,
    Tipo: o.isBarrel208 ? "Barril 208L" : o.category === "transmision" ? "Transmisión/Caja" : "Motor Bidón/Otro",
    Ultima_Carga: o.lastRestockDate || "Sin compra en período",
    Factura_Ultima_Carga: o.lastRestockInvoice || "-",
    Litros_Cargados: o.lastRestockQty || 0,
    Consumo_Desde_Carga_L: o.kardexNetSinceRestock || o.otsExactQtySinceRestock,
    OTs_Desde_Carga: o.otsCountSinceRestock,
    Ritmo_Diario_L: o.dailyRateSinceRestock,
    Stock_Sistema: o.stockActual,
    Fugas_Sin_Rebaje_L: o.fugasLitrosNoRebajados,
    Stock_Ajustado_Real: o.stockAjustadoPorFugas,
    Autonomia_Estimada_Dias: o.estimatedDaysLeft ?? "-",
    Costo_Desde_Carga: o.costSinceRestock,
    Venta_Desde_Carga: o.saleSinceRestock,
    Margen_Desde_Carga: o.marginSinceRestock,
    Margen_Pct: o.marginPctSinceRestock,
    Consumo_Periodo_Completo_L: o.otsExactQtyFull || o.kardexNetFull,
    Venta_Periodo_Completo: o.saleFull,
  }));
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(oilRows), "Consumo_Por_Aceite");

  if (report.barrelCycles.length > 0) {
    const cycleRows = report.barrelCycles.map((c) => ({
      Codigo: c.oilCode,
      Aceite: c.oilName,
      Ciclo: `Barril #${c.cycleNumber}${c.isCurrent ? " (Actual)" : ""}`,
      Fecha_Carga: c.startDate,
      Fecha_Cierre: c.endDate,
      Factura: c.invoice,
      Litros_Cargados: c.loadedQty,
      Consumo_Neto_Kardex_L: c.consumedNet,
      Salidas_OT: c.salidasCount,
      Duracion_Dias: c.days,
      Ritmo_Litros_Dia: c.dailyRate,
    }));
    XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(cycleRows), "Ciclos_Barriles");
  }

  const auditRows = report.auditIssues.map((a) => ({
    Severidad: a.severity.toUpperCase(),
    Tipo: a.type,
    Codigo: a.code || "-",
    Folio_OT: a.folio || "-",
    Fecha: a.date || "-",
    Impacto_Litros: a.impactLiters ?? 0,
    Impacto_Venta_CLP: a.impactMoney ?? 0,
    Hallazgo: a.title,
    Detalle: a.detail,
  }));
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(auditRows), "Auditoria_Anomalias");

  const ordersToExport =
    filteredOrders ||
    (scope === "since_restock"
      ? report.orders.filter((o) => o.inSinceLastRestock || o.isManual)
      : report.orders);
  const orderRows = ordersToExport.map((o) => ({
    Folio: o.folio,
    Fecha: o.date,
    Codigo: o.code,
    Aceite_Normalizado: o.cleanName,
    Viscosidad: o.viscosity,
    Marca_Aceite: o.oilBrand,
    Nombre_Original_OT: o.rawName,
    Manual_Cod0: o.isManual ? "SI" : "NO",
    Rebajado_Bodega: o.rebajado,
    Cant_Columna_Original: o.qtyColumn,
    Cant_Real_Corregida: o.exactQty,
    Redondeo_Corregido: o.wasRounded ? "SI" : "NO",
    Marca_Vehiculo: o.brand,
    Modelo: o.model,
    Patente: o.plate,
    Cliente: o.client,
    Costo_Unitario: o.unitCost,
    Total_Costo: o.totalCost,
    Total_Venta: o.totalSale,
    Margen: o.margin,
  }));
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(orderRows), "Detalle_OTs_Limpio");

  const stamp = new Date().toISOString().slice(0, 10);
  XLSX.writeFile(wb, `QM_Consumo_Aceites_${stamp}.xlsx`);
}

export function exportOilOrdersToCsv(orders: OilOrderRecord[]) {
  const headers = [
    "Folio",
    "Fecha",
    "Codigo",
    "Aceite",
    "Viscosidad",
    "Marca_Aceite",
    "Marca_Vehiculo",
    "Modelo",
    "Patente",
    "Cliente",
    "Cant_Original",
    "Cant_Real_L",
    "Costo_Total_CLP",
    "Venta_Total_CLP",
    "Margen_CLP",
    "Rebajado",
    "Manual_Cod0",
  ];

  const escape = (v: string | number) => {
    const s = String(v ?? "").replace(/"/g, '""');
    return s.includes(";") || s.includes('"') || s.includes("\n") ? `"${s}"` : s;
  };

  const lines = [
    headers.join(";"),
    ...orders.map((o) =>
      [
        o.folio,
        o.date,
        o.code,
        o.cleanName,
        o.viscosity,
        o.oilBrand,
        o.brand,
        o.model,
        o.plate,
        o.client,
        String(o.qtyColumn).replace(".", ","),
        String(o.exactQty).replace(".", ","),
        Math.round(o.totalCost),
        Math.round(o.totalSale),
        Math.round(o.margin),
        o.rebajado,
        o.isManual ? "SI" : "NO",
      ]
        .map(escape)
        .join(";")
    ),
  ];

  const blob = new Blob(["\uFEFF" + lines.join("\r\n")], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `QM_Detalle_Aceites_${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

// ============================================================================
// Anonymous Demo Report (Safe for public repo — zero real client data)
// ============================================================================

export function createDemoOilReport(): OilAnalyticsReport {
  return {
    isDemo: true,
    loadedFiles: {},
    dateRange: {
      from: "05-01-2026",
      to: "09-12-2026",
      fromIso: "2026-01-05",
      toIso: "2026-12-09",
      totalDays: 338,
    },
    oils: [
      {
        code: "5W30-DEMO",
        name: "ACEITE SINTÉTICO 5W30 BARRIL 208LT (DEMO)",
        cleanName: "Sintético 5W30 · Barril 208L (Demo)",
        viscosity: "5W-30",
        oilBrand: "Mobil",
        category: "motor_barril",
        isBarrel208: true,
        stockActual: 24.5,
        stockCritico: 20,
        stockAjustadoPorFugas: 13.5,
        fugasLitrosNoRebajados: 11,
        unitCostCatalog: 5400,
        unitSaleCatalog: 9900,
        hasRestockInPeriod: true,
        restockCount: 5,
        lastRestockDate: "20-10-2026",
        lastRestockIso: "2026-10-20",
        lastRestockTs: new Date("2026-10-20T10:00:00").getTime(),
        lastRestockQty: 208,
        lastRestockInvoice: "DEMO-501",
        kardexNetSinceRestock: 183.5,
        kardexSalidasSinceRestock: 191.5,
        kardexDevolucionesSinceRestock: 8,
        otsCountSinceRestock: 34,
        otsExactQtySinceRestock: 183.5,
        otsRoundedQtySinceRestock: 185,
        costSinceRestock: 990900,
        saleSinceRestock: 1568925,
        marginSinceRestock: 578025,
        marginPctSinceRestock: 36.8,
        daysSinceRestock: 50,
        dailyRateSinceRestock: 3.67,
        estimatedDaysLeft: 7,
        kardexNetFull: 1042,
        otsCountFull: 190,
        otsExactQtyFull: 1042,
        otsRoundedQtyFull: 1054,
        costFull: 5020000,
        saleFull: 8850000,
        marginFull: 3830000,
        marginPctFull: 43.3,
        discrepancyCountSinceRestock: 0,
      },
      {
        code: "10W40-DEMO",
        name: "ACEITE SEMISINTÉTICO 10W40 BARRIL 208LT (DEMO)",
        cleanName: "Semisintético 10W40 · Barril 208L (Demo)",
        viscosity: "10W-40",
        oilBrand: "Valvoline",
        category: "motor_barril",
        isBarrel208: true,
        stockActual: 172.0,
        stockCritico: 20,
        stockAjustadoPorFugas: 172.0,
        fugasLitrosNoRebajados: 0,
        unitCostCatalog: 3800,
        unitSaleCatalog: 7100,
        hasRestockInPeriod: true,
        restockCount: 1,
        lastRestockDate: "15-08-2026",
        lastRestockIso: "2026-08-15",
        lastRestockTs: new Date("2026-08-15T10:00:00").getTime(),
        lastRestockQty: 208,
        lastRestockInvoice: "DEMO-312",
        kardexNetSinceRestock: 36.0,
        kardexSalidasSinceRestock: 36.0,
        kardexDevolucionesSinceRestock: 0,
        otsCountSinceRestock: 6,
        otsExactQtySinceRestock: 36.0,
        otsRoundedQtySinceRestock: 36.0,
        costSinceRestock: 136800,
        saleSinceRestock: 221000,
        marginSinceRestock: 84200,
        marginPctSinceRestock: 38.1,
        daysSinceRestock: 116,
        dailyRateSinceRestock: 0.31,
        estimatedDaysLeft: 555,
        kardexNetFull: 162,
        otsCountFull: 28,
        otsExactQtyFull: 162,
        otsRoundedQtyFull: 163,
        costFull: 560000,
        saleFull: 1020000,
        marginFull: 460000,
        marginPctFull: 45.1,
        discrepancyCountSinceRestock: 0,
      },
      {
        code: "75W90-DEMO",
        name: "ACEITE TRANSMISIÓN 75W90 (DEMO)",
        cleanName: "Transmisión 75W90 (Demo)",
        viscosity: "75W-90",
        oilBrand: "Genérico / Taller",
        category: "transmision",
        isBarrel208: false,
        stockActual: -14.5,
        stockCritico: 2,
        stockAjustadoPorFugas: -14.5,
        fugasLitrosNoRebajados: 0,
        unitCostCatalog: 9800,
        unitSaleCatalog: 16500,
        hasRestockInPeriod: true,
        restockCount: 1,
        lastRestockDate: "12-05-2026",
        lastRestockIso: "2026-05-12",
        lastRestockTs: new Date("2026-05-12T10:00:00").getTime(),
        lastRestockQty: 5,
        lastRestockInvoice: "DEMO-118",
        kardexNetSinceRestock: 16.5,
        kardexSalidasSinceRestock: 16.5,
        kardexDevolucionesSinceRestock: 0,
        otsCountSinceRestock: 5,
        otsExactQtySinceRestock: 16.5,
        otsRoundedQtySinceRestock: 17,
        costSinceRestock: 161700,
        saleSinceRestock: 272250,
        marginSinceRestock: 110550,
        marginPctSinceRestock: 40.6,
        daysSinceRestock: 211,
        dailyRateSinceRestock: 0.08,
        estimatedDaysLeft: null,
        kardexNetFull: 21.5,
        otsCountFull: 7,
        otsExactQtyFull: 21.5,
        otsRoundedQtyFull: 22,
        costFull: 210000,
        saleFull: 354000,
        marginFull: 144000,
        marginPctFull: 40.7,
        discrepancyCountSinceRestock: 0,
      },
    ],
    barrelCycles: [
      { oilCode: "5W30-DEMO", oilName: "Sintético 5W30 · Barril 208L (Demo)", cycleNumber: 1, startDate: "18-01-2026", startIso: "2026-01-18", endDate: "22-02-2026", endIso: "2026-02-22", invoice: "DEMO-101", loadedQty: 208, consumedNet: 210.5, salidasCount: 42, days: 35, dailyRate: 6.01, isCurrent: false },
      { oilCode: "5W30-DEMO", oilName: "Sintético 5W30 · Barril 208L (Demo)", cycleNumber: 2, startDate: "22-02-2026", startIso: "2026-02-22", endDate: "28-04-2026", endIso: "2026-04-28", invoice: "DEMO-204", loadedQty: 208, consumedNet: 194.0, salidasCount: 36, days: 65, dailyRate: 2.98, isCurrent: false },
      { oilCode: "5W30-DEMO", oilName: "Sintético 5W30 · Barril 208L (Demo)", cycleNumber: 3, startDate: "28-04-2026", startIso: "2026-04-28", endDate: "25-06-2026", endIso: "2026-06-25", invoice: "DEMO-309", loadedQty: 208, consumedNet: 216.2, salidasCount: 40, days: 58, dailyRate: 3.73, isCurrent: false },
      { oilCode: "5W30-DEMO", oilName: "Sintético 5W30 · Barril 208L (Demo)", cycleNumber: 4, startDate: "25-06-2026", startIso: "2026-06-25", endDate: "20-10-2026", endIso: "2026-10-20", invoice: "DEMO-415", loadedQty: 208, consumedNet: 201.8, salidasCount: 38, days: 117, dailyRate: 1.72, isCurrent: false },
      { oilCode: "5W30-DEMO", oilName: "Sintético 5W30 · Barril 208L (Demo)", cycleNumber: 5, startDate: "20-10-2026", startIso: "2026-10-20", endDate: "09-12-2026", endIso: "2026-12-09", invoice: "DEMO-501", loadedQty: 208, consumedNet: 183.5, salidasCount: 34, days: 50, dailyRate: 3.67, isCurrent: true },
    ],
    monthlySeries: [
      { monthKey: "2026-07", monthLabel: "Jul 26", oilCode: "5W30-DEMO", oilName: "Sintético 5W30 · Barril 208L (Demo)", liters: 92, ots: 18, cost: 432400, sale: 787000, margin: 354600, avgUnitCost: 4700, avgUnitSale: 8550, marginPct: 45.1 },
      { monthKey: "2026-08", monthLabel: "Ago 26", oilCode: "5W30-DEMO", oilName: "Sintético 5W30 · Barril 208L (Demo)", liters: 108, ots: 21, cost: 534600, sale: 923400, margin: 388800, avgUnitCost: 4950, avgUnitSale: 8550, marginPct: 42.1 },
      { monthKey: "2026-09", monthLabel: "Sep 26", oilCode: "5W30-DEMO", oilName: "Sintético 5W30 · Barril 208L (Demo)", liters: 116.5, ots: 22, cost: 611625, sale: 996075, margin: 384450, avgUnitCost: 5250, avgUnitSale: 8550, marginPct: 38.6 },
      { monthKey: "2026-10", monthLabel: "Oct 26", oilCode: "5W30-DEMO", oilName: "Sintético 5W30 · Barril 208L (Demo)", liters: 124, ots: 24, cost: 669600, sale: 1060200, margin: 390600, avgUnitCost: 5400, avgUnitSale: 8550, marginPct: 36.8 },
      { monthKey: "2026-11", monthLabel: "Nov 26", oilCode: "5W30-DEMO", oilName: "Sintético 5W30 · Barril 208L (Demo)", liters: 138.5, ots: 26, cost: 747900, sale: 1184175, margin: 436275, avgUnitCost: 5400, avgUnitSale: 8550, marginPct: 36.8 },
      { monthKey: "2026-12", monthLabel: "Dic 26", oilCode: "5W30-DEMO", oilName: "Sintético 5W30 · Barril 208L (Demo)", liters: 45, ots: 9, cost: 243000, sale: 384750, margin: 141750, avgUnitCost: 5400, avgUnitSale: 8550, marginPct: 36.8 },
      { monthKey: "2026-09", monthLabel: "Sep 26", oilCode: "10W40-DEMO", oilName: "Semisintético 10W40 · Barril 208L (Demo)", liters: 14, ots: 2, cost: 53200, sale: 86000, margin: 32800, avgUnitCost: 3800, avgUnitSale: 6142, marginPct: 38.1 },
      { monthKey: "2026-11", monthLabel: "Nov 26", oilCode: "10W40-DEMO", oilName: "Semisintético 10W40 · Barril 208L (Demo)", liters: 22, ots: 4, cost: 83600, sale: 135000, margin: 51400, avgUnitCost: 3800, avgUnitSale: 6136, marginPct: 38.1 },
    ],
    orders: [
      { id: "demo-1", folio: "4201", date: "04-12-2026", dateIso: "2026-12-04", ts: new Date("2026-12-04").getTime(), monthKey: "2026-12", client: "Flota Demo Norte", plate: "DEMO-01", brand: "HYUNDAI", model: "TUCSON", year: "2022", code: "5W30-DEMO", rawName: "ACEITE SINTÉTICO 5W30 BARRIL 208LT (DEMO)", cleanName: "Sintético 5W30 · Barril 208L (Demo)", viscosity: "5W-30", oilBrand: "Mobil", category: "motor_barril", qtyColumn: 5, exactQty: 4.5, wasRounded: true, unitCost: 5400, totalCost: 24300, unitSale: 8550, totalSale: 38475, margin: 14175, rebajado: "SI", isManual: false, inSinceLastRestock: true, suspectedTargetCode: null },
      { id: "demo-2", folio: "4188", date: "01-12-2026", dateIso: "2026-12-01", ts: new Date("2026-12-01").getTime(), monthKey: "2026-12", client: "Transportes Demo", plate: "DEMO-02", brand: "TOYOTA", model: "HILUX", year: "2021", code: "5W30-DEMO", rawName: "ACEITE SINTÉTICO 5W30 BARRIL 208LT (DEMO)", cleanName: "Sintético 5W30 · Barril 208L (Demo)", viscosity: "5W-30", oilBrand: "Mobil", category: "motor_barril", qtyColumn: 7, exactQty: 6.5, wasRounded: true, unitCost: 5400, totalCost: 35100, unitSale: 8550, totalSale: 55575, margin: 20475, rebajado: "SI", isManual: false, inSinceLastRestock: true, suspectedTargetCode: null },
      { id: "demo-3", folio: "4170", date: "26-11-2026", dateIso: "2026-11-26", ts: new Date("2026-11-26").getTime(), monthKey: "2026-11", client: "Cliente Demo C", plate: "DEMO-03", brand: "PEUGEOT", model: "2008", year: "2024", code: "0", rawName: "ACEITE 5W30 DIGITADO MANUAL (DEMO)", cleanName: "ACEITE 5W30 DIGITADO MANUAL (DEMO)", viscosity: "5W-30", oilBrand: "Genérico / Taller", category: "motor_bidon", qtyColumn: 5, exactQty: 5, wasRounded: false, unitCost: 5400, totalCost: 27000, unitSale: 8550, totalSale: 42750, margin: 15750, rebajado: "SI", isManual: true, inSinceLastRestock: true, suspectedTargetCode: "5W30-DEMO" },
      { id: "demo-4", folio: "4169", date: "25-11-2026", dateIso: "2026-11-25", ts: new Date("2026-11-25").getTime(), monthKey: "2026-11", client: "Servicios Maule Demo", plate: "DEMO-04", brand: "NISSAN", model: "NAVARA", year: "2020", code: "10W40-DEMO", rawName: "ACEITE SEMISINTÉTICO 10W40 BARRIL 208LT (DEMO)", cleanName: "Semisintético 10W40 · Barril 208L (Demo)", viscosity: "10W-40", oilBrand: "Valvoline", category: "motor_barril", qtyColumn: 7, exactQty: 7, wasRounded: false, unitCost: 3800, totalCost: 26600, unitSale: 6140, totalSale: 42980, margin: 16380, rebajado: "SI", isManual: false, inSinceLastRestock: true, suspectedTargetCode: null },
      { id: "demo-5", folio: "4140", date: "10-11-2026", dateIso: "2026-11-10", ts: new Date("2026-11-10").getTime(), monthKey: "2026-11", client: "Flota Demo Norte", plate: "DEMO-05", brand: "TOYOTA", model: "RAV4", year: "2023", code: "5W30-DEMO", rawName: "ACEITE SINTÉTICO 5W30 BARRIL 208LT (DEMO)", cleanName: "Sintético 5W30 · Barril 208L (Demo)", viscosity: "5W-30", oilBrand: "Mobil", category: "motor_barril", qtyColumn: 4, exactQty: 4.2, wasRounded: true, unitCost: 5400, totalCost: 22680, unitSale: 8550, totalSale: 35910, margin: 13230, rebajado: "SI", isManual: false, inSinceLastRestock: true, suspectedTargetCode: null },
      { id: "demo-6", folio: "4095", date: "28-10-2026", dateIso: "2026-10-28", ts: new Date("2026-10-28").getTime(), monthKey: "2026-10", client: "Transportes Demo", plate: "DEMO-06", brand: "HYUNDAI", model: "SANTA FE", year: "2020", code: "5W30-DEMO", rawName: "ACEITE SINTÉTICO 5W30 BARRIL 208LT (DEMO)", cleanName: "Sintético 5W30 · Barril 208L (Demo)", viscosity: "5W-30", oilBrand: "Mobil", category: "motor_barril", qtyColumn: 7, exactQty: 7, wasRounded: false, unitCost: 5400, totalCost: 37800, unitSale: 8550, totalSale: 59850, margin: 22050, rebajado: "SI", isManual: false, inSinceLastRestock: true, suspectedTargetCode: null },
      { id: "demo-7", folio: "4010", date: "25-09-2026", dateIso: "2026-09-25", ts: new Date("2026-09-25").getTime(), monthKey: "2026-09", client: "Cliente Demo E", plate: "DEMO-07", brand: "CHEVROLET", model: "SILVERADO", year: "2021", code: "5W30-DEMO", rawName: "ACEITE SINTÉTICO 5W30 BARRIL 208LT (DEMO)", cleanName: "Sintético 5W30 · Barril 208L (Demo)", viscosity: "5W-30", oilBrand: "Mobil", category: "motor_barril", qtyColumn: 8, exactQty: 8, wasRounded: false, unitCost: 5250, totalCost: 42000, unitSale: 8550, totalSale: 68400, margin: 26400, rebajado: "SI", isManual: false, inSinceLastRestock: false, suspectedTargetCode: null },
      { id: "demo-8", folio: "3960", date: "14-09-2026", dateIso: "2026-09-14", ts: new Date("2026-09-14").getTime(), monthKey: "2026-09", client: "Servicios Maule Demo", plate: "DEMO-08", brand: "NISSAN", model: "NP300", year: "2022", code: "10W40-DEMO", rawName: "ACEITE SEMISINTÉTICO 10W40 BARRIL 208LT (DEMO)", cleanName: "Semisintético 10W40 · Barril 208L (Demo)", viscosity: "10W-40", oilBrand: "Valvoline", category: "motor_barril", qtyColumn: 7, exactQty: 7, wasRounded: false, unitCost: 3800, totalCost: 26600, unitSale: 6140, totalSale: 42980, margin: 16380, rebajado: "SI", isManual: false, inSinceLastRestock: true, suspectedTargetCode: null },
    ],
    auditIssues: [
      {
        id: "demo-audit-1",
        severity: "critical",
        type: "manual_typo",
        folio: "4170",
        date: "26-11-2026",
        code: "5W30-DEMO",
        impactLiters: 5,
        impactMoney: 42750,
        title: "Ejemplo de aceite digitado a mano (Cod = 0)",
        detail: "Carga tus 3 CSV reales de Gestión Taller (productos.csv, movimientos.csv y gastos.csv) para auditar automáticamente los typos, OTs sin rebaje y el consumo real desde la última carga de cada barril.",
      },
      {
        id: "demo-audit-2",
        severity: "info",
        type: "rounding_bug",
        impactLiters: 1.5,
        title: "Ejemplo de corrección automática de redondeo",
        detail: "El motor reconstruye los decimales reales (ej. 4,5 L o 6,5 L) desde Total Costo / Valor Costo para cuadrar al 100% con el Kardex.",
      },
    ],
    summary: {
      totalActiveOils: 3,
      totalLitersSinceRestock: 236.0,
      totalLitersFullPeriod: 1225.5,
      totalSaleSinceRestock: 2062175,
      totalCostSinceRestock: 1289400,
      totalSaleFullPeriod: 10224000,
      totalCostFullPeriod: 5790000,
      totalManualEntries: 1,
      totalNotDeductedLiters: 11,
      totalRoundingInflationLiters: 12,
      totalNotDeductedRows: 1,
      totalRoundingRows: 14,
    },
  };
}
