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

export interface OilSpecialMovement {
  id: number;
  kind: "adjustment" | "internal_use";
  date: string; // DD-MM-YYYY
  dateIso: string; // YYYY-MM-DD
  year: string;
  code: string;
  oilName: string;
  liters: number;
  obs: string;
  user: string;
}

export interface OilProductSummary {
  code: string;
  name: string;
  cleanName: string;
  viscosity: string;
  oilBrand: string;
  category: "motor_barril" | "motor_bidon" | "transmision" | "otro";
  isBarrel208: boolean;
  unitMultiplier: number; // 4 for 4LT jugs (e.g. 106101), 1 otherwise
  stockActual: number; // In Liters (after unitMultiplier), from productos.csv
  stockDisplay: number; // In Liters, including any post-productos.csv restock detected in movimientos
  postCatalogRestockLiters: number; // e.g. +208 L loaded on 10-12-2026 when productos.csv is from 09-12-2026
  stockNote: string | null;
  stockCritico: number;
  stockAjustadoPorFugas: number;
  fugasLitrosNoRebajados: number;
  manualAdjustmentsLiters: number; // Separated mermas / cuadraturas
  internalUsageLiters: number; // Separated internal workshop equipment (elevadores)
  unitCostCatalog: number; // Per liter
  unitSaleCatalog: number; // Per liter
  // Restock info
  hasRestockInPeriod: boolean;
  restockCount: number;
  lastRestockDate: string | null;
  lastRestockIso: string | null;
  lastRestockTs: number | null;
  lastRestockQty: number;
  lastRestockInvoice: string | null;
  // Previous closed barrel cycle (helpful when current barrel was just loaded today)
  prevBarrelSummary: {
    startDate: string;
    endDate: string;
    loadedQty: number;
    consumedNet: number;
    days: number;
    invoice: string;
  } | null;
  // Consumption SINCE last restock (OT-only, excluding mermas & internal use)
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
  // Full period totals (OT-only)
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
  consumedNet: number; // Pure OT consumption (excluding mermas & internal use)
  adjustmentsLiters: number; // Cuadraturas / mermas in this cycle
  internalUseLiters: number; // Internal workshop use in this cycle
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
  unitMultiplier: number;
  qtyColumn: number;
  exactQty: number; // Always in Liters
  wasRounded: boolean;
  unitCost: number; // Per liter
  totalCost: number;
  unitSale: number; // Per liter
  totalSale: number;
  margin: number;
  rebajado: string;
  isManual: boolean;
  inSinceLastRestock: boolean;
  suspectedTargetCode: string | null;
  source: "gastos" | "kardex_only";
  hasFinancials: boolean;
}

export interface OilAuditIssue {
  id: string;
  severity: "critical" | "warning" | "info";
  type:
    | "manual_typo"
    | "not_deducted"
    | "rounding_bug"
    | "negative_stock"
    | "catalog_unit_error"
    | "stock_adjustment"
    | "internal_use";
  title: string;
  detail: string;
  folio?: string;
  date?: string;
  dateIso?: string;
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
  availableYears: string[];
  financialDateRange: {
    fromIso: string | null;
    toIso: string | null;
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
  specialMovements: OilSpecialMovement[];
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
    totalAdjustmentsLiters: number;
    totalInternalUseLiters: number;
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
  financialOrdersCount: number;
}

// ============================================================================
// Parsing helpers (Chilean CSV format: semicolon, dot thousands, comma decimal)
// ============================================================================

export function parseChileanNumber(s: string | number | undefined | null): number {
  if (typeof s === "number") return isNaN(s) ? 0 : s;
  if (!s) return 0;
  const trimmed = String(s).trim().replace(/^"+|"+$/g, "").replace(/\$/g, "").replace(/\s/g, "");
  if (!trimmed) return 0;
  if (/e[+-]?\d+$/i.test(trimmed)) {
    const n = parseFloat(trimmed.replace(",", "."));
    return isNaN(n) ? 0 : Math.abs(n) < 1e-5 ? 0 : n;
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

/**
 * Robust semicolon CSV parser hardened against Gestão Taller quirks:
 * - Strips UTF-8 BOM
 * - Converts bare CR (\r not followed by \n) inside text fields to spaces so rows never split
 * - Re-attaches orphan continuation lines lacking the delimiter
 */
export function parseSemicolonCsvText(rawText: string): RawCsvTable {
  const cleaned = rawText.replace(/^\uFEFF/, "").replace(/\r(?!\n)/g, " ");
  const rawLines = cleaned.split(/\r?\n/);
  if (rawLines.length === 0) return { headers: [], rows: [] };

  const firstNonEmpty = rawLines.find((l) => l.trim().length > 0);
  if (!firstNonEmpty) return { headers: [], rows: [] };

  const semiCount = (firstNonEmpty.match(/;/g) || []).length;
  const commaCount = (firstNonEmpty.match(/,/g) || []).length;
  const delim = semiCount >= commaCount ? ";" : ",";

  const lines: string[] = [];
  for (const line of rawLines) {
    if (!line.trim()) continue;
    if (lines.length === 0) {
      lines.push(line);
      continue;
    }
    if (!line.includes(delim)) {
      lines[lines.length - 1] += " " + line.trim();
    } else {
      lines.push(line);
    }
  }

  const headers = lines[0].split(delim).map((h) => h.trim().replace(/^"+|"+$/g, ""));
  const rows: Record<string, string>[] = [];

  for (let i = 1; i < lines.length; i++) {
    const cols = lines[i].split(delim);
    const obj: Record<string, string> = {};
    for (let c = 0; c < headers.length; c++) {
      obj[headers[c]] = (cols[c] ?? "").trim().replace(/^"+|"+$/g, "");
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
// Oil detection, unit conversion (bidones 4LT), viscosity & brand extraction
// ============================================================================

const OIL_INCLUDE_REGEX =
  /(aceit|aciete|acite|aseite|mobil|modil|valvoline|shell\s*helix|castrol|motul|liqui\s*moly|total\s+\d|quartz|dexron|5w\s*-?\s*30|5w\s*-?\s*40|10w\s*-?\s*40|15w\s*-?\s*40|0w\s*-?\s*20|0w\s*-?\s*30|0w\s*-?\s*40|5w\s*-?\s*20|20w\s*-?\s*50|75w\s*-?\s*90|75w\s*-?\s*80|80w\s*-?\s*90|85w\s*-?\s*140|\batf\b|cvtf|208\s*lt|208lt)/i;

const OIL_EXCLUDE_REGEX =
  /(filtro|f\.\s*aceite|f\.\s*elem|elemento\s*(filtrante|aceite)|bomba|cadena|tensor|guia|enfriador|sensor|tapon|tapón|empaquetadura|junta|carter|cárter|reten|retén|manguera|varilla|switch|bulbo|tapa|radiador|tubo|deslizante|neumatico|parabrisa|petroleo|diesel|refrigerante|coolant|aditivo|grasa|tambor\s*(de\s*)?freno|rectific|abrazadera|ampolleta|pastilla|disco|correa)/i;

const INTERNAL_USE_REGEX =
  /(elevador|ewlevador|lubricentro|maquinaria|uso\s*interno|compresor|prensa|taller\s*interno)/i;

function isRealOil(name: string, code: string, tipo = ""): boolean {
  const combined = `${code} ${name}`.trim();
  if (OIL_EXCLUDE_REGEX.test(name)) return false;
  if (OIL_EXCLUDE_REGEX.test(combined) && !/aceite/i.test(name)) return false;
  if (OIL_INCLUDE_REGEX.test(combined)) return true;
  if (/lubricante/i.test(tipo) && !OIL_EXCLUDE_REGEX.test(name)) return true;
  return false;
}

/**
 * Confirmed workshop rule: 4LT packaged jugs sold by jug (e.g. 106101 MOBIL 1 ESP 5W30 4LT)
 * represent 4 liters per unit in Gestión Taller.
 */
export function getLitersPerUnit(name: string, code: string): number {
  const u = `${code} ${name}`.toUpperCase();
  if (code === "106101") return 4;
  if (/\b4\s*LT\b|\b4\s*L\b/.test(u) && !u.includes("208")) return 4;
  return 1;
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
  if (code === "100732103") return "Valvoline";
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

  let minFinIso: string | null = null;
  let maxFinIso: string | null = null;

  type MovClass = "purchase" | "ot_sale" | "ot_return" | "internal_use" | "stock_adjustment" | "deleted_invoice";

  interface ParsedMov {
    id: number;
    ts: number;
    dateOnly: string;
    dateIso: string;
    monthKey: string;
    tipo: "ENTRADA" | "SALIDA";
    movClass: MovClass;
    code: string;
    name: string;
    qty: number; // Always normalized to Liters
    obs: string;
    user: string;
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

    const mult = getLitersPerUnit(name, code);
    const tipoMov = (m["Tipo Mov."] || "").toUpperCase() === "ENTRADA" ? "ENTRADA" : "SALIDA";
    const obs = (m["Observaciones"] || "").trim();
    const user = (m["Usuario"] || "").trim();
    const obsU = obs.toUpperCase();
    const folioMatch = obs.match(/ORDEN\s*N°?\s*(\d+)/i);
    const invMatch = obs.match(/FACTURA\s+COMPRA\s*N°?\s*(\d+)/i);

    let movClass: MovClass;
    if (tipoMov === "ENTRADA") {
      if (/ELIMINACI[ÓO]N\s+DE\s+PRODUCTO\s+EN\s+ORDEN|ANULACI|DEVOLU/i.test(obs)) {
        movClass = "ot_return";
      } else if (/FACTURA|COMPRA|GUIA|BOLETA/i.test(obs)) {
        movClass = "purchase";
      } else {
        movClass = "stock_adjustment";
      }
    } else {
      if (/ELIMINACI[ÓO]N\s+FACTURA/i.test(obs)) {
        movClass = "deleted_invoice";
      } else if (/ASIGNACI[ÓO]N\s+A\s+ORDEN|ORDEN\s+DE\s+TRABAJO|ORDEN\s*N°?/i.test(obsU)) {
        movClass = "ot_sale";
      } else if (INTERNAL_USE_REGEX.test(obs)) {
        movClass = "internal_use";
      } else {
        movClass = "stock_adjustment";
      }
    }

    const rawQty = parseChileanNumber(m["Cant. Mov."]);
    const qtyLiters = Math.round(rawQty * mult * 100) / 100;

    oilMovs.push({
      id: Number(m["ID"]) || 0,
      ts: parsedDate.ts,
      dateOnly: parsedDate.dateOnly,
      dateIso: parsedDate.dateIso,
      monthKey: parsedDate.monthKey,
      tipo: tipoMov,
      movClass,
      code,
      name: cleanOilDisplayName(name || code),
      qty: qtyLiters,
      obs,
      user,
      folio: folioMatch ? folioMatch[1] : null,
      invoice: invMatch ? invMatch[1] : null,
    });
  }

  oilMovs.sort((a, b) => a.ts - b.ts || a.id - b.id);

  // Parse gastos.csv (full financial + vehicle records)
  const oilOrders: OilOrderRecord[] = [];
  const gastosFolioCodeKeys = new Set<string>();
  let rowIdx = 0;

  for (const g of gastoRows) {
    rowIdx++;
    const parsedDate = parseChileanDate(g["Fecha"] || g["Fecha "] || "");
    registerTs(parsedDate);
    if (!parsedDate) continue;

    if (!minFinIso || parsedDate.dateIso < minFinIso) minFinIso = parsedDate.dateIso;
    if (!maxFinIso || parsedDate.dateIso > maxFinIso) maxFinIso = parsedDate.dateIso;

    const code = (g["Cod. Producto"] || "").trim();
    const rawName = (g["Nombre Producto"] || "").trim();
    const prod = prodByCode.get(code);
    const isManual = code === "" || code === "0";

    const matchesByCode = !isManual && oilProductCodes.has(code);
    const matchesByName = isRealOil(rawName, code, prod?.["Tipo"] || "");
    if (!matchesByCode && !matchesByName) continue;

    if (!isManual) oilProductCodes.add(code);

    const displayName = cleanOilDisplayName(prod?.["Nombre"] || rawName);
    const mult = isManual ? 1 : getLitersPerUnit(displayName, code);

    const qtyColumnRaw = parseChileanNumber(g["Cantidad"]);
    const unitCostRaw = parseChileanNumber(g["Valor Costo"]);
    const totalCost = parseChileanNumber(g["Total Costo"]);
    const unitSaleRaw = parseChileanNumber(g["Valor Venta"]);
    const totalSale = parseChileanNumber(g["Total Venta"]);

    let exactUnits = qtyColumnRaw;
    let wasRounded = false;
    if (unitCostRaw > 10 && totalCost > 0) {
      const implied = totalCost / unitCostRaw;
      if (Math.abs(implied - qtyColumnRaw) > 0.02 && Math.abs(implied - qtyColumnRaw) < 1.0) {
        exactUnits = Math.round(implied * 100) / 100;
        wasRounded = true;
      }
    }

    const exactQty = Math.round(exactUnits * mult * 100) / 100;
    const qtyColumn = Math.round(qtyColumnRaw * mult * 100) / 100;
    const unitCost = mult > 1 ? Math.round(unitCostRaw / mult) : unitCostRaw;
    const unitSale = mult > 1 ? Math.round(unitSaleRaw / mult) : unitSaleRaw;

    const suspectedTargetCode = isManual
      ? guessSuspectedOilCode(rawName, unitSaleRaw, unitCostRaw)
      : null;

    const { category } = classifyOil(displayName, isManual ? suspectedTargetCode || "0" : code);
    const folio = (g["Folio"] || "").trim();
    if (!isManual && folio) {
      gastosFolioCodeKeys.add(`${folio}||${code}`);
    }

    oilOrders.push({
      id: `${folio || "X"}-${code || "0"}-${rowIdx}`,
      folio,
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
      unitMultiplier: mult,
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
      source: "gastos",
      hasFinancials: true,
    });
  }

  // Synthesize historical Kardex OT records for periods outside gastos.csv (e.g. full 2025 history)
  // Group OT sales & OT returns by (folio, code) so cancelled typos (e.g. 250 L in / 250 L out) net cleanly to 0!
  const kardexOtAgg = new Map<
    string,
    {
      folio: string;
      code: string;
      name: string;
      dateOnly: string;
      dateIso: string;
      monthKey: string;
      ts: number;
      netQty: number;
    }
  >();

  for (const m of oilMovs) {
    if (m.movClass !== "ot_sale" && m.movClass !== "ot_return") continue;
    if (!m.folio) continue;
    const key = `${m.folio}||${m.code}`;
    // Skip OTs already present with full financial detail in gastos.csv
    if (gastosFolioCodeKeys.has(key)) continue;
    // Also skip dates inside gastos.csv coverage if gastos.csv exists (to avoid double counting unlinked returns/edge cases)
    if (minFinIso && maxFinIso && m.dateIso >= minFinIso && m.dateIso <= maxFinIso) continue;

    const delta = m.movClass === "ot_sale" ? m.qty : -m.qty;
    const existing = kardexOtAgg.get(key);
    if (!existing) {
      kardexOtAgg.set(key, {
        folio: m.folio,
        code: m.code,
        name: m.name,
        dateOnly: m.dateOnly,
        dateIso: m.dateIso,
        monthKey: m.monthKey,
        ts: m.ts,
        netQty: delta,
      });
    } else {
      existing.netQty += delta;
    }
  }

  let histIdx = 0;
  for (const item of kardexOtAgg.values()) {
    const netQty = Math.round(item.netQty * 100) / 100;
    if (netQty <= 0.01) continue;
    histIdx++;
    const prod = prodByCode.get(item.code);
    const displayName = cleanOilDisplayName(prod?.["Nombre"] || item.name);
    const mult = getLitersPerUnit(displayName, item.code);
    const { category } = classifyOil(displayName, item.code);

    oilOrders.push({
      id: `kx-${item.folio}-${item.code}-${histIdx}`,
      folio: item.folio,
      date: item.dateOnly,
      dateIso: item.dateIso,
      ts: item.ts,
      monthKey: item.monthKey,
      client: "",
      plate: "",
      brand: "",
      model: "",
      year: "",
      code: item.code,
      rawName: displayName,
      cleanName: displayName,
      viscosity: extractViscosity(displayName, item.code),
      oilBrand: extractOilBrand(displayName, item.code),
      category,
      unitMultiplier: mult,
      qtyColumn: netQty,
      exactQty: netQty,
      wasRounded: false,
      unitCost: 0,
      totalCost: 0,
      unitSale: 0,
      totalSale: 0,
      margin: 0,
      rebajado: "SI",
      isManual: false,
      inSinceLastRestock: false,
      suspectedTargetCode: null,
      source: "kardex_only",
      hasFinancials: false,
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
  const specialMovements: OilSpecialMovement[] = [];
  const auditIssues: OilAuditIssue[] = [];

  // Record separated Mermas / Cuadraturas & Internal Workshop Usage
  for (const m of oilMovs) {
    if (m.movClass === "stock_adjustment" || m.movClass === "internal_use") {
      const signedLiters = m.tipo === "SALIDA" ? m.qty : -m.qty;
      if (Math.abs(signedLiters) < 0.01) continue;
      const kind = m.movClass === "internal_use" ? "internal_use" : "adjustment";
      specialMovements.push({
        id: m.id,
        kind,
        date: m.dateOnly,
        dateIso: m.dateIso,
        year: m.dateIso.slice(0, 4),
        code: m.code,
        oilName: m.name,
        liters: Math.round(signedLiters * 100) / 100,
        obs: m.obs || "Sin observación",
        user: m.user || "Sistema",
      });
      auditIssues.push({
        id: `${kind}-${m.id}`,
        severity: kind === "internal_use" ? "info" : "warning",
        type: kind === "internal_use" ? "internal_use" : "stock_adjustment",
        date: m.dateOnly,
        dateIso: m.dateIso,
        code: m.code,
        impactLiters: Math.abs(Math.round(signedLiters * 100) / 100),
        title:
          kind === "internal_use"
            ? `Uso interno taller (${m.code}): ${Math.abs(signedLiters)} L`
            : `Ajuste / Cuadratura de bodega (${m.code}): ${signedLiters > 0 ? "−" : "+"}${Math.abs(signedLiters)} L`,
        detail: `${m.dateOnly} (${m.user || "FINANZAS"}): "${m.obs}". Separado del consumo de clientes/OTs para no distorsionar métricas.`,
      });
    }
  }
  specialMovements.sort((a, b) => b.dateIso.localeCompare(a.dateIso) || b.id - a.id);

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
        detail: `"${cleanOilDisplayName(prod["Nombre"] || "")}" tiene Valor Costo $${Math.round(cost).toLocaleString("es-CL")} (precio tambor completo) y Valor Venta $${Math.round(sale).toLocaleString("es-CL")}.`,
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
        dateIso: ord.dateIso,
        code: ord.suspectedTargetCode || "0",
        impactLiters: ord.exactQty,
        impactMoney: ord.totalSale,
        title: `Aceite digitado a mano (Cod = 0): "${ord.rawName}"`,
        detail: [
          `OT ${ord.folio} (${ord.date}, ${ord.brand} ${ord.model}). Cant: ${ord.exactQty} L.`,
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
        dateIso: ord.dateIso,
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

    // Ignore completely inactive oils (e.g. 106075 with 1 cancelled OT and 0 stock)
    const netActivity =
      ords.length > 0 ||
      movs.some((m) => m.movClass === "purchase") ||
      Math.abs(
        movs.reduce((s, m) => s + (m.tipo === "ENTRADA" ? m.qty : -m.qty), 0)
      ) > 0.01;
    if (!netActivity) continue;

    const prod = prodByCode.get(code);
    const rawName = prod?.["Nombre"] || movs[0]?.name || ords[0]?.rawName || code;
    const cleanName = cleanOilDisplayName(rawName);
    const mult = getLitersPerUnit(cleanName, code);
    const { category, isBarrel208 } = classifyOil(cleanName, code);

    const stockActualRaw = prod ? parseChileanNumber(prod["Stock Actual"]) : 0;
    const stockCriticoRaw = prod ? parseChileanNumber(prod["Stock Crítico"]) : 0;
    const stockActual = Math.round(stockActualRaw * mult * 100) / 100;
    const stockCritico = Math.round(stockCriticoRaw * mult * 100) / 100;

    const unitCostCatalogRaw = prod ? parseChileanNumber(prod["Valor Costo"]) : 0;
    const unitSaleCatalogRaw = prod ? parseChileanNumber(prod["Valor Venta"]) : 0;
    const unitCostCatalog = mult > 1 ? Math.round(unitCostCatalogRaw / mult) : unitCostCatalogRaw;
    const unitSaleCatalog = mult > 1 ? Math.round(unitSaleCatalogRaw / mult) : unitSaleCatalogRaw;

    const purchaseIndices: number[] = [];
    movs.forEach((m, i) => {
      if (m.movClass === "purchase") purchaseIndices.push(i);
    });

    // Build Barrel Cycles separating pure OT consumption from Mermas & Internal Workshop use
    const productCycles: BarrelCycleItem[] = [];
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
        let adj = 0;
        let internalUse = 0;
        let salCount = 0;
        for (const sm of slice) {
          if (sm.movClass === "ot_sale") {
            sal += sm.qty;
            salCount++;
          } else if (sm.movClass === "ot_return") {
            dev += sm.qty;
          } else if (sm.movClass === "stock_adjustment") {
            adj += sm.tipo === "SALIDA" ? sm.qty : -sm.qty;
          } else if (sm.movClass === "internal_use") {
            internalUse += sm.qty;
          }
        }
        const net = Math.round((sal - dev) * 100) / 100;
        const days = Math.max(0, Math.round((endTs - startMov.ts) / (1000 * 60 * 60 * 24)));
        const cycleItem: BarrelCycleItem = {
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
          adjustmentsLiters: Math.round(adj * 100) / 100,
          internalUseLiters: Math.round(internalUse * 100) / 100,
          salidasCount: salCount,
          days: Math.max(1, days),
          dailyRate: days > 0 ? Math.round((net / days) * 100) / 100 : 0,
          isCurrent,
        };
        productCycles.push(cycleItem);
        barrelCycles.push(cycleItem);
      });
    }

    const hasRestock = purchaseIndices.length > 0;
    const lastPurchaseIdx = hasRestock ? purchaseIndices[purchaseIndices.length - 1] : -1;
    const lastRestockMov = hasRestock ? movs[lastPurchaseIdx] : null;

    // Pure OT Kardex helper (excludes mermas/cuadraturas and internal workshop use!)
    const calcKardex = (list: ParsedMov[]) => {
      let sal = 0;
      let dev = 0;
      let adj = 0;
      let internalUse = 0;
      const byFolio = new Map<string, number>();
      for (const m of list) {
        if (m.movClass === "ot_sale") {
          sal += m.qty;
          if (m.folio) byFolio.set(m.folio, (byFolio.get(m.folio) || 0) + m.qty);
        } else if (m.movClass === "ot_return") {
          dev += m.qty;
          if (m.folio) byFolio.set(m.folio, (byFolio.get(m.folio) || 0) - m.qty);
        } else if (m.movClass === "stock_adjustment") {
          adj += m.tipo === "SALIDA" ? m.qty : -m.qty;
        } else if (m.movClass === "internal_use") {
          internalUse += m.qty;
        }
      }
      return {
        sal: Math.round(sal * 100) / 100,
        dev: Math.round(dev * 100) / 100,
        net: Math.round((sal - dev) * 100) / 100,
        adj: Math.round(adj * 100) / 100,
        internalUse: Math.round(internalUse * 100) / 100,
        byFolio,
      };
    };

    const kFull = calcKardex(movs);
    const movsSinceRestock = hasRestock ? movs.slice(lastPurchaseIdx + 1) : movs;
    const kSince = calcKardex(movsSinceRestock);

    // Detect if a restock happened strictly AFTER gastos.csv / productos.csv cutoff (e.g. 10-12-2026 +208 L)
    let postCatalogRestockLiters = 0;
    let stockNote: string | null = null;
    if (
      lastRestockMov &&
      maxFinIso &&
      lastRestockMov.dateIso > maxFinIso &&
      kSince.net === 0 &&
      stockActual < lastRestockMov.qty
    ) {
      postCatalogRestockLiters = lastRestockMov.qty;
      stockNote = `Incluye carga +${lastRestockMov.qty} L del ${lastRestockMov.dateOnly} (posterior a productos.csv)`;
    } else if (mult > 1) {
      stockNote = `Convertido a litros (${stockActualRaw} bidones × ${mult} L)`;
    }
    const stockDisplay = Math.round((stockActual + postCatalogRestockLiters) * 100) / 100;

    const prevCycle = productCycles.length >= 2 ? productCycles[productCycles.length - 2] : null;
    const prevBarrelSummary = prevCycle
      ? {
          startDate: prevCycle.startDate,
          endDate: prevCycle.endDate,
          loadedQty: prevCycle.loadedQty,
          consumedNet: prevCycle.consumedNet,
          days: prevCycle.days,
          invoice: prevCycle.invoice,
        }
      : null;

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

    // If current barrel was JUST loaded (0 L consumed so far), use the previous closed cycle's real pace for autonomy estimate
    const dailyRate =
      primaryConsumptionSince > 0
        ? Math.round((primaryConsumptionSince / daysSinceRestock) * 100) / 100
        : prevCycle && prevCycle.dailyRate > 0
        ? prevCycle.dailyRate
        : 0;

    const fugas = Math.round((leakageByCode.get(code) || 0) * 100) / 100;
    const stockAjustado = Math.round((stockDisplay - fugas) * 100) / 100;

    const estimatedDaysLeft =
      dailyRate > 0 && stockDisplay > 0 ? Math.max(0, Math.round(stockDisplay / dailyRate)) : null;

    if (stockDisplay < 0) {
      auditIssues.push({
        id: `neg-stock-${code}`,
        severity: "warning",
        type: "negative_stock",
        code,
        impactLiters: Math.abs(stockDisplay),
        title: `Descuadre de inventario (${code}): ${stockDisplay} L en sistema`,
        detail: `"${cleanName}" registra ${stockDisplay} L en productos.csv porque se descontaron más litros en OTs que facturas de compra ingresadas en Gestión Taller.`,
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
      unitMultiplier: mult,
      stockActual,
      stockDisplay,
      postCatalogRestockLiters,
      stockNote,
      stockCritico,
      stockAjustadoPorFugas: stockAjustado,
      fugasLitrosNoRebajados: fugas,
      manualAdjustmentsLiters: kFull.adj,
      internalUsageLiters: kFull.internalUse,
      unitCostCatalog,
      unitSaleCatalog,
      hasRestockInPeriod: hasRestock,
      restockCount: purchaseIndices.length,
      lastRestockDate: lastRestockMov?.dateOnly || null,
      lastRestockIso: lastRestockMov?.dateIso || null,
      lastRestockTs: lastRestockMov?.ts || null,
      lastRestockQty: lastRestockMov?.qty || 0,
      lastRestockInvoice: lastRestockMov?.invoice || null,
      prevBarrelSummary,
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
      impactLiters: Math.abs(roundingInflation),
      title: `Redondeo de decimales en gastos.csv (${roundedOrders.length} OTs corregidas)`,
      detail: `Gestión Taller redondea a entero la columna Cantidad en gastos.csv (diferencia acumulada ${roundingInflation >= 0 ? "+" : ""}${roundingInflation} L). El sistema reconstruye automáticamente el decimal real desde Total Costo / Valor Costo.`,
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
        unitCostSum: ord.hasFinancials && ord.unitCost > 10 ? ord.unitCost : 0,
        unitSaleSum: ord.hasFinancials && ord.unitSale > 10 ? ord.unitSale : 0,
        unitCount: ord.hasFinancials && ord.unitCost > 10 ? 1 : 0,
      });
    } else {
      existing.liters += ord.exactQty;
      existing.ots += 1;
      existing.cost += ord.totalCost;
      existing.sale += ord.totalSale;
      if (ord.hasFinancials && ord.unitCost > 10) {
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

  const totalAdjustmentsLiters =
    Math.round(
      specialMovements
        .filter((s) => s.kind === "adjustment")
        .reduce((acc, s) => acc + s.liters, 0) * 100
    ) / 100;
  const totalInternalUseLiters =
    Math.round(
      specialMovements
        .filter((s) => s.kind === "internal_use")
        .reduce((acc, s) => acc + s.liters, 0) * 100
    ) / 100;

  const yearsSet = new Set<string>();
  for (const o of oilOrders) yearsSet.add(o.dateIso.slice(0, 4));
  for (const m of oilMovs) yearsSet.add(m.dateIso.slice(0, 4));
  const availableYears = Array.from(yearsSet).filter((y) => /^\d{4}$/.test(y)).sort((a, b) => b.localeCompare(a));

  return {
    isDemo: false,
    loadedFiles: {
      productos: input.productos?.fileName,
      movimientos: input.movimientos?.fileName,
      gastos: input.gastos?.fileName,
    },
    availableYears,
    financialDateRange: {
      fromIso: minFinIso,
      toIso: maxFinIso,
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
    specialMovements,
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
      totalAdjustmentsLiters,
      totalInternalUseLiters,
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
    let financialOrdersCount = 0;
    for (const o of list) {
      liters += o.exactQty;
      if (o.hasFinancials) {
        cost += o.totalCost;
        sale += o.totalSale;
        financialOrdersCount++;
      }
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
      financialOrdersCount,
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
    costDeltaPct:
      cur.financialOrdersCount > 0 && prev && prev.financialOrdersCount > 0
        ? calcPctDelta(cur.cost, prev.cost)
        : null,
    currentSale: cur.sale,
    previousSale: prev ? prev.sale : null,
    saleDeltaPct:
      cur.financialOrdersCount > 0 && prev && prev.financialOrdersCount > 0
        ? calcPctDelta(cur.sale, prev.sale)
        : null,
    currentOts: cur.ots,
    previousOts: prev ? prev.ots : null,
    otsDeltaPct: calcPctDelta(cur.ots, prev ? prev.ots : null),
    currentVehicles: cur.vehicles,
    previousVehicles: prev ? prev.vehicles : null,
    vehiclesDeltaPct: calcPctDelta(cur.vehicles, prev ? prev.vehicles : null),
    currentAvgPerChange: cur.avg,
    previousAvgPerChange: prev ? prev.avg : null,
    avgDeltaPct: calcPctDelta(cur.avg, prev ? prev.avg : null),
    financialOrdersCount: cur.financialOrdersCount,
  };
}

// ============================================================================
// Multi-sheet Executive Excel Exporter (.xlsx) + Clean CSV Exporter (.csv)
// ============================================================================

export function exportOilReportToExcel(
  report: OilAnalyticsReport,
  periodLabel: string,
  filteredOrders?: OilOrderRecord[]
) {
  const wb = XLSX.utils.book_new();
  const ordersToExport = filteredOrders || report.orders;
  const totalLiters = Math.round(ordersToExport.reduce((s, o) => s + o.exactQty, 0) * 100) / 100;
  const totalCost = Math.round(ordersToExport.reduce((s, o) => s + o.totalCost, 0));
  const totalSale = Math.round(ordersToExport.reduce((s, o) => s + o.totalSale, 0));

  const kpiRows = [
    { Indicador: "Taller", Valor: "Quality Maule SpA — Reporte Consumo de Aceites" },
    { Indicador: "Filtro / Ventana Activa", Valor: periodLabel },
    {
      Indicador: "Rango Completo Cargado",
      Valor: `${report.dateRange.from} al ${report.dateRange.to} (${report.dateRange.totalDays} días)`,
    },
    { Indicador: "Litros consumidos (OTs filtradas)", Valor: totalLiters },
    { Indicador: "Órdenes de trabajo (OTs)", Valor: ordersToExport.length },
    { Indicador: "Costo Total Aceites (CLP · con gastos.csv)", Valor: totalCost },
    { Indicador: "Venta Total Aceites (CLP · con gastos.csv)", Valor: totalSale },
    { Indicador: "Margen Bruto (CLP)", Valor: totalSale - totalCost },
    { Indicador: "Mermas / Ajustes de Inventario separados (L)", Valor: report.summary.totalAdjustmentsLiters },
    { Indicador: "Uso Interno Maquinaria Taller separado (L)", Valor: report.summary.totalInternalUseLiters },
    { Indicador: "Fugas detectadas sin rebaje de stock (L)", Valor: report.summary.totalNotDeductedLiters },
  ];
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(kpiRows), "Resumen_Ejecutivo");

  const oilRows = report.oils.map((o) => ({
    Codigo: o.code,
    Aceite: o.cleanName,
    Viscosidad: o.viscosity,
    Marca_Aceite: o.oilBrand,
    Factor_Litros_Unidad: o.unitMultiplier,
    Tipo: o.isBarrel208 ? "Barril 208L" : o.category === "transmision" ? "Transmisión/Caja" : "Motor Bidón/Otro",
    Ultima_Carga: o.lastRestockDate || "Sin compra registrada",
    Factura_Ultima_Carga: o.lastRestockInvoice || "-",
    Litros_Ultima_Carga: o.lastRestockQty || 0,
    Consumo_OT_Desde_Carga_L: o.kardexNetSinceRestock,
    Stock_Productos_CSV_L: o.stockActual,
    Stock_Actualizado_L: o.stockDisplay,
    Mermas_Ajustes_Separados_L: o.manualAdjustmentsLiters,
    Uso_Interno_Taller_L: o.internalUsageLiters,
    Fugas_Sin_Rebaje_L: o.fugasLitrosNoRebajados,
    Autonomia_Estimada_Dias: o.estimatedDaysLeft ?? "-",
    Consumo_OT_Historico_L: o.otsExactQtyFull || o.kardexNetFull,
  }));
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(oilRows), "Resumen_Por_Aceite");

  if (report.barrelCycles.length > 0) {
    const cycleRows = report.barrelCycles.map((c) => ({
      Codigo: c.oilCode,
      Aceite: c.oilName,
      Ciclo: `Barril #${c.cycleNumber}${c.isCurrent ? " (Actual)" : ""}`,
      Fecha_Carga: c.startDate,
      Fecha_Cierre: c.endDate,
      Factura: c.invoice,
      Litros_Cargados: c.loadedQty,
      Consumo_OT_Neto_L: c.consumedNet,
      Mermas_Cuadraturas_L: c.adjustmentsLiters,
      Uso_Interno_L: c.internalUseLiters,
      Salidas_OT: c.salidasCount,
      Duracion_Dias: c.days,
      Ritmo_Litros_Dia: c.dailyRate,
    }));
    XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(cycleRows), "Ciclos_Barriles");
  }

  if (report.specialMovements.length > 0) {
    const specRows = report.specialMovements.map((s) => ({
      ID: s.id,
      Fecha: s.date,
      Categoria: s.kind === "internal_use" ? "Uso Interno Taller" : "Merma / Cuadratura",
      Codigo: s.code,
      Aceite: s.oilName,
      Litros: s.liters,
      Usuario: s.user,
      Observacion: s.obs,
    }));
    XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(specRows), "Mermas_y_Uso_Interno");
  }

  const orderRows = ordersToExport.map((o) => ({
    Folio: o.folio,
    Fecha: o.date,
    Origen: o.source === "gastos" ? "OT + Financiero" : "Kardex Histórico",
    Codigo: o.code,
    Aceite_Normalizado: o.cleanName,
    Viscosidad: o.viscosity,
    Marca_Aceite: o.oilBrand,
    Litros_Reales: o.exactQty,
    Factor_Unidad: o.unitMultiplier > 1 ? `Bidón ${o.unitMultiplier}L` : "Litro",
    Marca_Vehiculo: o.brand || "-",
    Modelo: o.model || "-",
    Patente: o.plate || "-",
    Cliente: o.client || "-",
    Costo_Total_CLP: o.hasFinancials ? o.totalCost : "-",
    Venta_Total_CLP: o.hasFinancials ? o.totalSale : "-",
    Margen_CLP: o.hasFinancials ? o.margin : "-",
    Rebajado_Bodega: o.rebajado,
    Manual_Cod0: o.isManual ? "SI" : "NO",
  }));
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(orderRows), "Detalle_OTs");

  const stamp = new Date().toISOString().slice(0, 10);
  XLSX.writeFile(wb, `QM_Consumo_Aceites_${stamp}.xlsx`);
}

export function exportOilOrdersToCsv(orders: OilOrderRecord[]) {
  const headers = [
    "Folio",
    "Fecha",
    "Origen",
    "Codigo",
    "Aceite",
    "Viscosidad",
    "Marca_Aceite",
    "Marca_Vehiculo",
    "Modelo",
    "Patente",
    "Cliente",
    "Litros_Reales",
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
        o.source === "gastos" ? "OT + Financiero" : "Kardex",
        o.code,
        o.cleanName,
        o.viscosity,
        o.oilBrand,
        o.brand,
        o.model,
        o.plate,
        o.client,
        String(o.exactQty).replace(".", ","),
        o.hasFinancials ? Math.round(o.totalCost) : "",
        o.hasFinancials ? Math.round(o.totalSale) : "",
        o.hasFinancials ? Math.round(o.margin) : "",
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
