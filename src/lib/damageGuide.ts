import seedJson from "@/data/damageSeed.json";

export type DamageDomain = "dyp" | "mech";

export const DYP_WORKS = [
  "Reparar",
  "Reemplazar",
  "Desmontar y montar",
  "Pintar",
  "Pintar pieza nueva",
] as const;
export type DypWork = (typeof DYP_WORKS)[number];

export const DYP_VEHICLE_TYPES = ["Auto", "SUV", "Camioneta", "Camión, bus o furgón"];
export const MECH_VEHICLE_TYPES = ["Auto", "SUV", "Camioneta", "Furgón", "Camión o bus"];

/** Línea de precio de Desabolladura y Pintura. `qty` = horas (reparar/reemplazar/desmontar) o unidades de pintura. */
export interface DypLine {
  group: string; // zona
  item: string; // pieza
  work: string;
  type: string;
  qty: number;
  price: number; // neto
  manual?: boolean;
  id?: string;
  createdAt?: string;
  createdBy?: string;
  note?: string;
}

/** Línea de precio de Mecánica (una OT con un solo trabajo, o carga manual). */
export interface MechLine {
  group: string;
  item: string;
  type: string;
  labor: number;
  parts: number; // repuestos, venta
  total: number; // neto
  manual?: boolean;
  id?: string;
  createdAt?: string;
  createdBy?: string;
  note?: string;
}

interface SeedShape {
  generatedAt: string;
  rates: { dypRepair: number; dypRemount: number; dypPaint: number; mechHour: number; iva: number };
  dyp: { catalog: [string, string][]; rows: [string, string, string, string, number, number][] };
  mech: { catalog: [string, string][]; rows: [string, string, string, number, number, number][] };
}

const seed = seedJson as unknown as SeedShape;

export const GUIDE_RATES = seed.rates;
export const GUIDE_GENERATED_AT = seed.generatedAt;
export const DYP_CATALOG = seed.dyp.catalog;
export const MECH_CATALOG = seed.mech.catalog;

export const DYP_SEED: DypLine[] = seed.dyp.rows.map(([group, item, work, type, qty, price]) => ({
  group,
  item,
  work,
  type,
  qty,
  price,
}));

export const MECH_SEED: MechLine[] = seed.mech.rows.map(([group, item, type, labor, parts, total]) => ({
  group,
  item,
  type,
  labor,
  parts,
  total,
}));

export function percentile(values: number[], p: number): number {
  if (!values.length) return 0;
  const s = [...values].sort((a, b) => a - b);
  const idx = (s.length - 1) * p;
  const lo = Math.floor(idx);
  const hi = Math.ceil(idx);
  return s[lo] + (s[hi] - s[lo]) * (idx - lo);
}

export interface Range {
  cases: number;
  low: number;
  typical: number;
  high: number;
}

export function rangeOf(values: number[]): Range {
  return {
    cases: values.length,
    low: percentile(values, 0.25),
    typical: percentile(values, 0.5),
    high: percentile(values, 0.75),
  };
}

export type Level = "low" | "typical" | "high";
export const LEVEL_LABEL: Record<Level, string> = { low: "Leve", typical: "Típico", high: "Fuerte" };

export function pick(range: Range, level: Level): number {
  return range[level];
}

export function roundMoney(n: number, step = 500): number {
  return Math.round(n / step) * step;
}

export interface DypStat {
  price: Range;
  qty: Range;
}

export function dypStat(lines: DypLine[], item: string, work: string, type: string): DypStat {
  const f = lines.filter((l) => l.item === item && l.work === work && (type === "Todos" || l.type === type));
  return { price: rangeOf(f.map((l) => l.price)), qty: rangeOf(f.map((l) => l.qty)) };
}

export interface MechStat {
  labor: Range;
  parts: Range;
  total: Range;
}

export function mechStat(lines: MechLine[], item: string, type: string): MechStat {
  const f = lines.filter((l) => l.item === item && (type === "Todos" || l.type === type));
  return {
    labor: rangeOf(f.map((l) => l.labor)),
    parts: rangeOf(f.map((l) => l.parts)),
    total: rangeOf(f.map((l) => l.total)),
  };
}
