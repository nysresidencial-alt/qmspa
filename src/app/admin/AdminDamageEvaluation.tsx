"use client";

import { useEffect, useMemo, useState } from "react";
import { Car, Hammer, Loader2, Plus, Search, Trash2, X, PlusCircle, Wrench } from "lucide-react";
import {
  DYP_CATALOG,
  DYP_SEED,
  DYP_VEHICLE_TYPES,
  DYP_WORKS,
  GUIDE_GENERATED_AT,
  GUIDE_RATES,
  LEVEL_LABEL,
  MECH_CATALOG,
  MECH_SEED,
  MECH_VEHICLE_TYPES,
  dypStat,
  mechStat,
  pick,
  roundMoney,
  type DamageDomain,
  type DypLine,
  type Level,
  type MechLine,
} from "@/lib/damageGuide";
import {
  addManualPriceAction,
  deleteManualPriceAction,
  getManualPricesAction,
} from "@/app/actions/damage";

const clp = (n: number) => `$${Math.round(n).toLocaleString("es-CL")}`;
const LEVELS: Level[] = ["low", "typical", "high"];

const card =
  "bg-white dark:bg-[#0f1622] border border-[#e2e8f0] dark:border-[#1e293b] rounded-2xl";
const input =
  "h-9 px-3 rounded-xl text-sm bg-[#f8fafc] dark:bg-[#0b111a] border border-[#e2e8f0] dark:border-[#1e293b] text-[#0f172a] dark:text-[#e2e8f0] focus:outline-none focus:ring-2 focus:ring-[#009fe3]/40";
const btnPrimary =
  "inline-flex items-center justify-center gap-1.5 h-9 px-3.5 rounded-full text-xs font-bold text-white bg-[#009fe3] hover:bg-[#0087c1] transition-colors disabled:opacity-50 cursor-pointer";
const btnGhost =
  "inline-flex items-center justify-center gap-1.5 h-8 px-3 rounded-full text-xs font-bold text-[#009fe3] bg-[#009fe3]/10 hover:bg-[#009fe3]/20 transition-colors cursor-pointer";

type AnyEntry = (DypLine | MechLine) & { id?: string };

interface LoaderPrefill {
  group?: string;
  item?: string;
  work?: string;
  type?: string;
  qty?: number;
  price?: number;
  labor?: number;
  parts?: number;
}

/* ============================ Modal "Cargar precio" ============================ */
function LoadPriceModal({
  domain,
  catalog,
  prefill,
  onClose,
  onSaved,
}: {
  domain: DamageDomain;
  catalog: [string, string][];
  prefill: LoaderPrefill;
  onClose: () => void;
  onSaved: (entry: AnyEntry) => void;
}) {
  const types = domain === "dyp" ? DYP_VEHICLE_TYPES : MECH_VEHICLE_TYPES;
  const groups = useMemo(() => Array.from(new Set(catalog.map((c) => c[0]))), [catalog]);
  const [item, setItem] = useState(prefill.item ?? "");
  const [group, setGroup] = useState(prefill.group ?? "");
  const [work, setWork] = useState(prefill.work ?? "Reparar");
  const [type, setType] = useState(prefill.type && prefill.type !== "Todos" ? prefill.type : types[0]);
  const [qty, setQty] = useState(prefill.qty ? String(Math.round(prefill.qty * 100) / 100) : "");
  const [price, setPrice] = useState(prefill.price ? String(Math.round(prefill.price)) : "");
  const [labor, setLabor] = useState(prefill.labor ? String(Math.round(prefill.labor)) : "");
  const [parts, setParts] = useState(prefill.parts ? String(Math.round(prefill.parts)) : "");
  const [note, setNote] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const known = catalog.find((c) => c[1].toLowerCase() === item.trim().toLowerCase());
  const effectiveGroup = known ? known[0] : group;

  const total = domain === "mech" && !price ? Number(labor || 0) + Number(parts || 0) : Number(price || 0);

  async function save() {
    setError("");
    if (!item.trim()) return setError("Indica la pieza o trabajo.");
    if (!effectiveGroup) return setError("Elige una zona o grupo.");
    if (!(total > 0)) return setError("Ingresa un precio neto mayor a 0.");
    setSaving(true);
    const res = await addManualPriceAction(
      domain,
      domain === "dyp"
        ? { group: effectiveGroup, item: known ? known[1] : item, work, type, qty, price, note }
        : { group: effectiveGroup, item: known ? known[1] : item, type, labor, parts, total, note }
    );
    setSaving(false);
    if (!res.success || !res.entry) return setError(res.error || "No se pudo guardar.");
    onSaved(res.entry);
    onClose();
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 p-0 sm:p-4" role="dialog" aria-modal="true">
      <div className={`${card} w-full sm:max-w-lg p-5 space-y-4 max-h-[90vh] overflow-y-auto rounded-b-none sm:rounded-2xl`}>
        <div className="flex items-start justify-between gap-3">
          <div>
            <h3 className="text-base font-extrabold text-[#0f172a] dark:text-white">Cargar precio</h3>
            <p className="text-xs text-[#64748b] dark:text-[#94a3b8]">
              Se suma a la base y mejora las próximas evaluaciones. Precio neto, sin IVA.
            </p>
          </div>
          <button type="button" onClick={onClose} aria-label="Cerrar" className="p-1.5 rounded-full hover:bg-[#f1f5f9] dark:hover:bg-[#1e293b] cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-2 gap-3 text-xs font-semibold text-[#475569] dark:text-[#94a3b8]">
          <label className="col-span-2 space-y-1">
            {domain === "dyp" ? "Pieza" : "Trabajo"} (elige o escribe uno nuevo)
            <input className={`${input} w-full`} list="dmg-items" value={item} onChange={(e) => setItem(e.target.value)} />
            <datalist id="dmg-items">
              {catalog.map(([g, i]) => (
                <option key={g + i} value={i} />
              ))}
            </datalist>
          </label>
          <label className="space-y-1">
            {domain === "dyp" ? "Zona" : "Grupo"}
            {known ? (
              <input className={`${input} w-full opacity-70`} value={known[0]} disabled />
            ) : (
              <input className={`${input} w-full`} list="dmg-groups" value={group} onChange={(e) => setGroup(e.target.value)} placeholder="Elige o crea" />
            )}
            <datalist id="dmg-groups">
              {groups.map((g) => (
                <option key={g} value={g} />
              ))}
            </datalist>
          </label>
          <label className="space-y-1">
            Tipo de vehículo
            <select className={`${input} w-full`} value={type} onChange={(e) => setType(e.target.value)}>
              {types.map((t) => (
                <option key={t}>{t}</option>
              ))}
            </select>
          </label>
          {domain === "dyp" ? (
            <>
              <label className="space-y-1">
                Trabajo
                <select className={`${input} w-full`} value={work} onChange={(e) => setWork(e.target.value)}>
                  {DYP_WORKS.map((w) => (
                    <option key={w}>{w}</option>
                  ))}
                </select>
              </label>
              <label className="space-y-1">
                {work.startsWith("Pintar") ? "Unidades de pintura" : "Horas"}
                <input className={`${input} w-full`} inputMode="decimal" value={qty} onChange={(e) => setQty(e.target.value)} />
              </label>
              <label className="col-span-2 space-y-1">
                Precio neto ($)
                <input className={`${input} w-full`} inputMode="numeric" value={price} onChange={(e) => setPrice(e.target.value)} />
              </label>
            </>
          ) : (
            <>
              <label className="space-y-1">
                Mano de obra ($)
                <input className={`${input} w-full`} inputMode="numeric" value={labor} onChange={(e) => setLabor(e.target.value)} />
              </label>
              <label className="space-y-1">
                Repuestos, venta ($)
                <input className={`${input} w-full`} inputMode="numeric" value={parts} onChange={(e) => setParts(e.target.value)} />
              </label>
              <label className="col-span-2 space-y-1">
                Total neto ($) — vacío = mano de obra + repuestos
                <input className={`${input} w-full`} inputMode="numeric" value={price} placeholder={String(Number(labor || 0) + Number(parts || 0))} onChange={(e) => setPrice(e.target.value)} />
              </label>
            </>
          )}
          <label className="col-span-2 space-y-1">
            Nota (opcional)
            <input className={`${input} w-full`} maxLength={200} value={note} onChange={(e) => setNote(e.target.value)} placeholder="Ej: presupuesto aseguradora, taller externo…" />
          </label>
        </div>

        {error && <p className="text-xs font-semibold text-red-600 dark:text-red-400">{error}</p>}
        <div className="flex justify-end gap-2">
          <button type="button" onClick={onClose} className="h-9 px-4 rounded-full text-xs font-bold text-[#475569] dark:text-[#94a3b8] hover:bg-[#f1f5f9] dark:hover:bg-[#1e293b] cursor-pointer">
            Cancelar
          </button>
          <button type="button" onClick={save} disabled={saving} className={btnPrimary}>
            {saving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Plus className="w-3.5 h-3.5" />}
            Guardar precio
          </button>
        </div>
      </div>
    </div>
  );
}

/* ============================ Gestión de precios manuales ============================ */
function ManualList({
  domain,
  entries,
  onDelete,
}: {
  domain: DamageDomain;
  entries: AnyEntry[];
  onDelete: (id: string) => void;
}) {
  if (!entries.length) {
    return (
      <p className="text-xs text-[#64748b] dark:text-[#94a3b8]">
        Aún no hay precios cargados a mano. Cuando un precio no coincida con la guía, usa “Cargar precio”.
      </p>
    );
  }
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-xs">
        <thead>
          <tr className="text-left text-[#64748b] dark:text-[#94a3b8]">
            <th className="py-1.5 pr-3">{domain === "dyp" ? "Pieza / trabajo" : "Trabajo"}</th>
            <th className="pr-3">Tipo</th>
            <th className="pr-3 text-right">{domain === "dyp" ? "Horas/unid." : "MO"}</th>
            <th className="pr-3 text-right">{domain === "dyp" ? "Precio" : "Repuestos"}</th>
            {domain === "mech" && <th className="pr-3 text-right">Total</th>}
            <th className="pr-3">Cargó</th>
            <th />
          </tr>
        </thead>
        <tbody>
          {[...entries].reverse().map((e) => {
            const d = e as DypLine;
            const m = e as MechLine;
            return (
              <tr key={e.id} className="border-t border-[#e2e8f0] dark:border-[#1e293b] text-[#0f172a] dark:text-[#e2e8f0]">
                <td className="py-1.5 pr-3 font-semibold">
                  {e.item}
                  {domain === "dyp" && <span className="font-normal text-[#64748b]"> · {d.work}</span>}
                  {e.note && <div className="font-normal text-[#64748b] dark:text-[#94a3b8]">{e.note}</div>}
                </td>
                <td className="pr-3">{e.type}</td>
                <td className="pr-3 text-right">{domain === "dyp" ? d.qty || "—" : clp(m.labor)}</td>
                <td className="pr-3 text-right">{domain === "dyp" ? clp(d.price) : clp(m.parts)}</td>
                {domain === "mech" && <td className="pr-3 text-right font-bold">{clp(m.total)}</td>}
                <td className="pr-3 text-[#64748b]">{e.createdBy?.split("@")[0]}</td>
                <td className="text-right">
                  <button type="button" aria-label="Eliminar precio" onClick={() => e.id && onDelete(e.id)} className="p-1.5 rounded-full text-red-500 hover:bg-red-50 dark:hover:bg-red-950/30 cursor-pointer">
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

function useManual(domain: DamageDomain) {
  const [entries, setEntries] = useState<AnyEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  useEffect(() => {
    let alive = true;
    getManualPricesAction(domain).then((r) => {
      if (!alive) return;
      setEntries(r.entries as AnyEntry[]);
      if (!r.success) setError(r.error || "");
      setLoading(false);
    });
    return () => {
      alive = false;
    };
  }, [domain]);
  async function remove(id: string) {
    if (!window.confirm("¿Eliminar este precio de la base?")) return;
    const r = await deleteManualPriceAction(domain, id);
    if (r.success) setEntries((p) => p.filter((e) => e.id !== id));
    else setError(r.error || "");
  }
  return { entries, setEntries, loading, error, remove };
}

function Header({
  title,
  subtitle,
  type,
  setType,
  types,
  onLoad,
}: {
  title: string;
  subtitle: string;
  type: string;
  setType: (v: string) => void;
  types: string[];
  onLoad: () => void;
}) {
  return (
    <div className={`${card} p-4 flex flex-wrap items-center justify-between gap-3`}>
      <div>
        <h3 className="text-base font-extrabold text-[#0f172a] dark:text-white">{title}</h3>
        <p className="text-xs text-[#64748b] dark:text-[#94a3b8]">{subtitle}</p>
      </div>
      <div className="flex items-center gap-2 flex-wrap">
        <label className="flex items-center gap-1.5 text-xs font-semibold text-[#475569] dark:text-[#94a3b8]">
          <Car className="w-3.5 h-3.5" />
          <select className={input} value={type} onChange={(e) => setType(e.target.value)}>
            <option>Todos</option>
            {types.map((t) => (
              <option key={t}>{t}</option>
            ))}
          </select>
        </label>
        <button type="button" onClick={onLoad} className={btnPrimary}>
          <PlusCircle className="w-3.5 h-3.5" />
          Cargar precio
        </button>
      </div>
    </div>
  );
}

function RangeBadge({ cases, status }: { cases: number; status: "none" | "ok" | "out" }) {
  const map = {
    none: "bg-amber-50 text-amber-700 dark:bg-amber-950/30 dark:text-amber-400",
    ok: "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-400",
    out: "bg-red-50 text-red-700 dark:bg-red-950/30 dark:text-red-400",
  } as const;
  const label = status === "none" ? "Sin datos" : status === "ok" ? "En rango" : "No coincide";
  return (
    <span className={`inline-flex px-2 py-0.5 rounded-full text-[10.5px] font-bold ${map[status]}`}>
      {label}
      {status !== "none" && ` · ${cases} casos${cases < 3 ? " (referencia)" : ""}`}
    </span>
  );
}

function Totals({ net }: { net: number }) {
  const iva = net * GUIDE_RATES.iva;
  return (
    <div className="flex flex-wrap items-center justify-end gap-x-6 gap-y-1 pt-3 border-t border-[#e2e8f0] dark:border-[#1e293b] text-xs">
      <span className="text-[#64748b] dark:text-[#94a3b8]">
        Neto <b className="text-[#0f172a] dark:text-white">{clp(net)}</b>
      </span>
      <span className="text-[#64748b] dark:text-[#94a3b8]">
        IVA 19% <b className="text-[#0f172a] dark:text-white">{clp(iva)}</b>
      </span>
      <span className="text-sm font-extrabold text-[#009fe3]">Total {clp(net + iva)}</span>
    </div>
  );
}

/* ============================ Desabolladura y Pintura ============================ */
interface DypQuoteLine {
  uid: number;
  item: string;
  work: string;
  level: Level;
  override: string;
}

function DypPanel() {
  const { entries, setEntries, loading, error, remove } = useManual("dyp");
  const [type, setType] = useState("Todos");
  const [search, setSearch] = useState("");
  const [quote, setQuote] = useState<DypQuoteLine[]>([]);
  const [newItem, setNewItem] = useState("");
  const [newWork, setNewWork] = useState<string>("Reparar");
  const [loader, setLoader] = useState<LoaderPrefill | null>(null);

  const lines = useMemo(() => [...DYP_SEED, ...(entries as DypLine[])], [entries]);
  const catalog = useMemo(() => {
    const seen = new Set(DYP_CATALOG.map((c) => c[1]));
    const extra: [string, string][] = [];
    for (const e of entries as DypLine[]) {
      if (!seen.has(e.item)) {
        seen.add(e.item);
        extra.push([e.group, e.item]);
      }
    }
    return [...DYP_CATALOG, ...extra];
  }, [entries]);
  const groupOf = (item: string) => catalog.find((c) => c[1] === item)?.[0] ?? "";
  const zones = useMemo(() => Array.from(new Set(catalog.map((c) => c[0]))), [catalog]);

  // Índice item|work -> líneas, para que la tabla de la guía sea rápida.
  const index = useMemo(() => {
    const m = new Map<string, DypLine[]>();
    for (const l of lines) {
      const k = `${l.item}|${l.work}`;
      (m.get(k) ?? m.set(k, []).get(k)!).push(l);
    }
    return m;
  }, [lines]);
  const statFor = (item: string, work: string) =>
    dypStat(index.get(`${item}|${work}`) ?? [], item, work, type);

  const addLine = (item: string, work: string) => {
    if (!item) return;
    setQuote((q) => [...q, { uid: Date.now() + Math.random(), item, work, level: "typical", override: "" }]);
  };

  const computed = quote.map((l) => {
    const st = statFor(l.item, l.work);
    const suggested = roundMoney(pick(st.price, l.level));
    const final = l.override !== "" ? Number(l.override) || 0 : suggested;
    const status: "none" | "ok" | "out" =
      st.price.cases === 0 ? "none" : final >= st.price.low * 0.98 && final <= st.price.high * 1.02 ? "ok" : "out";
    return { l, st, suggested, final, status };
  });
  const net = computed.reduce((a, c) => a + c.final, 0);

  const q = search.trim().toLowerCase();

  return (
    <div className="space-y-5">
      <Header
        title="Desabolladura y Pintura"
        subtitle={`Guía basada en 137 presupuestos reales (neto). Tarifas: desabolladura ${clp(GUIDE_RATES.dypRepair)}/h · desmontaje ${clp(GUIDE_RATES.dypRemount)}/h · pintura ${clp(GUIDE_RATES.dypPaint)}/unidad.`}
        type={type}
        setType={setType}
        types={DYP_VEHICLE_TYPES}
        onLoad={() => setLoader({ type })}
      />

      {/* Evaluador */}
      <div className={`${card} p-4 space-y-3`}>
        <h4 className="text-sm font-extrabold text-[#0f172a] dark:text-white">Evaluar daño</h4>
        <div className="flex flex-wrap gap-2">
          <select className={`${input} flex-1 min-w-[200px]`} value={newItem} onChange={(e) => setNewItem(e.target.value)}>
            <option value="">Elige la pieza…</option>
            {zones.map((z) => (
              <optgroup key={z} label={z}>
                {catalog.filter((c) => c[0] === z).map((c) => (
                  <option key={c[1]} value={c[1]}>{c[1]}</option>
                ))}
              </optgroup>
            ))}
          </select>
          <select className={input} value={newWork} onChange={(e) => setNewWork(e.target.value)}>
            {DYP_WORKS.map((w) => (
              <option key={w}>{w}</option>
            ))}
          </select>
          <button type="button" className={btnPrimary} onClick={() => { addLine(newItem, newWork); }} disabled={!newItem}>
            <Plus className="w-3.5 h-3.5" /> Añadir
          </button>
        </div>

        {computed.length === 0 ? (
          <p className="text-xs text-[#64748b] dark:text-[#94a3b8]">
            Añade piezas aquí o haz clic en un precio de la guía de abajo.
          </p>
        ) : (
          <div className="space-y-2">
            {computed.map(({ l, st, suggested, final, status }) => (
              <div key={l.uid} className="rounded-xl border border-[#e2e8f0] dark:border-[#1e293b] p-3 space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="text-sm font-bold text-[#0f172a] dark:text-white">
                      {l.item} <span className="font-medium text-[#64748b]">· {l.work}</span>
                    </div>
                    <div className="text-[11px] text-[#64748b] dark:text-[#94a3b8]">
                      {st.price.cases > 0
                        ? `Rango ${clp(st.price.low)} – ${clp(st.price.high)} · ${pick(st.qty, l.level).toFixed(1)} ${l.work.startsWith("Pintar") ? "unid." : "h"} sugeridas`
                        : "No hay precios para esta combinación (con este tipo de vehículo)."}
                    </div>
                  </div>
                  <button type="button" aria-label="Quitar" onClick={() => setQuote((p) => p.filter((x) => x.uid !== l.uid))} className="p-1.5 rounded-full hover:bg-[#f1f5f9] dark:hover:bg-[#1e293b] cursor-pointer">
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <div className="inline-flex rounded-full bg-[#f1f5f9] dark:bg-[#1e293b] p-0.5">
                    {LEVELS.map((lv) => (
                      <button
                        key={lv}
                        type="button"
                        onClick={() => setQuote((p) => p.map((x) => (x.uid === l.uid ? { ...x, level: lv, override: "" } : x)))}
                        className={`px-3 py-1 rounded-full text-[11px] font-bold cursor-pointer ${l.level === lv ? "bg-[#009fe3] text-white" : "text-[#475569] dark:text-[#94a3b8]"}`}
                      >
                        {LEVEL_LABEL[lv]}
                      </button>
                    ))}
                  </div>
                  <label className="flex items-center gap-1.5 text-xs font-semibold text-[#475569] dark:text-[#94a3b8]">
                    Precio neto
                    <input
                      className={`${input} w-28 text-right`}
                      inputMode="numeric"
                      value={l.override !== "" ? l.override : String(suggested)}
                      onChange={(e) => setQuote((p) => p.map((x) => (x.uid === l.uid ? { ...x, override: e.target.value.replace(/\D/g, "") } : x)))}
                    />
                  </label>
                  <RangeBadge cases={st.price.cases} status={status} />
                  {status !== "ok" && final > 0 && (
                    <button
                      type="button"
                      className={btnGhost}
                      onClick={() =>
                        setLoader({ group: groupOf(l.item), item: l.item, work: l.work, type, qty: pick(st.qty, l.level), price: final })
                      }
                    >
                      <PlusCircle className="w-3.5 h-3.5" /> Cargar precio
                    </button>
                  )}
                </div>
              </div>
            ))}
            <Totals net={net} />
          </div>
        )}
      </div>

      {/* Guía */}
      <div className={`${card} p-4 space-y-3`}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h4 className="text-sm font-extrabold text-[#0f172a] dark:text-white">Guía de precios (típico neto)</h4>
          <div className="relative">
            <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-[#94a3b8]" />
            <input className={`${input} pl-8`} placeholder="Buscar pieza…" value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>
        </div>
        <p className="text-[11px] text-[#64748b] dark:text-[#94a3b8]">
          Haz clic en un precio para añadirlo a la evaluación. En gris: menos de 3 casos, úsalo solo como referencia.
        </p>
        <div className="overflow-x-auto max-h-[520px] overflow-y-auto">
          <table className="w-full text-xs">
            <thead className="sticky top-0 bg-white dark:bg-[#0f1622]">
              <tr className="text-left text-[#64748b] dark:text-[#94a3b8]">
                <th className="py-1.5 pr-3">Pieza</th>
                {DYP_WORKS.map((w) => (
                  <th key={w} className="pr-3 text-right whitespace-nowrap">{w}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {zones.map((z) => {
                const items = catalog.filter((c) => c[0] === z && (!q || c[1].toLowerCase().includes(q)));
                if (!items.length) return null;
                return [
                  <tr key={z}>
                    <td colSpan={6} className="pt-3 pb-1 text-[11px] font-extrabold uppercase tracking-wide text-[#009fe3]">{z}</td>
                  </tr>,
                  ...items.map(([, item]) => (
                    <tr key={item} className="border-t border-[#e2e8f0] dark:border-[#1e293b]">
                      <td className="py-1.5 pr-3 font-semibold text-[#0f172a] dark:text-[#e2e8f0]">{item}</td>
                      {DYP_WORKS.map((w) => {
                        const st = statFor(item, w);
                        return (
                          <td key={w} className="pr-3 text-right">
                            {st.price.cases ? (
                              <button
                                type="button"
                                onClick={() => addLine(item, w)}
                                className={`cursor-pointer hover:text-[#009fe3] ${st.price.cases < 3 ? "text-[#94a3b8]" : "text-[#0f172a] dark:text-[#e2e8f0]"}`}
                                title={`${st.price.cases} casos · ${clp(st.price.low)} – ${clp(st.price.high)}`}
                              >
                                {clp(st.price.typical)} <span className="text-[10px] text-[#94a3b8]">({st.price.cases})</span>
                              </button>
                            ) : (
                              <span className="text-[#cbd5e1] dark:text-[#334155]">—</span>
                            )}
                          </td>
                        );
                      })}
                    </tr>
                  )),
                ];
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Manuales */}
      <div className={`${card} p-4 space-y-3`}>
        <h4 className="text-sm font-extrabold text-[#0f172a] dark:text-white">
          Precios cargados manualmente ({entries.length})
        </h4>
        {loading ? <Loader2 className="w-4 h-4 animate-spin text-[#009fe3]" /> : <ManualList domain="dyp" entries={entries} onDelete={remove} />}
        {error && <p className="text-xs font-semibold text-red-600 dark:text-red-400">{error}</p>}
      </div>

      {loader && (
        <LoadPriceModal
          domain="dyp"
          catalog={catalog}
          prefill={loader}
          onClose={() => setLoader(null)}
          onSaved={(e) => setEntries((p) => [...p, e])}
        />
      )}
    </div>
  );
}

/* ============================ Mecánica ============================ */
interface MechQuoteLine {
  uid: number;
  item: string;
  level: Level;
  override: string;
}

function MechPanel() {
  const { entries, setEntries, loading, error, remove } = useManual("mech");
  const [type, setType] = useState("Todos");
  const [search, setSearch] = useState("");
  const [quote, setQuote] = useState<MechQuoteLine[]>([]);
  const [newItem, setNewItem] = useState("");
  const [loader, setLoader] = useState<LoaderPrefill | null>(null);

  const lines = useMemo(() => [...MECH_SEED, ...(entries as MechLine[])], [entries]);
  const catalog = useMemo(() => {
    const seen = new Set(MECH_CATALOG.map((c) => c[1]));
    const extra: [string, string][] = [];
    for (const e of entries as MechLine[]) {
      if (!seen.has(e.item)) {
        seen.add(e.item);
        extra.push([e.group, e.item]);
      }
    }
    return [...MECH_CATALOG, ...extra];
  }, [entries]);
  const groups = useMemo(() => Array.from(new Set(catalog.map((c) => c[0]))), [catalog]);
  const groupOf = (item: string) => catalog.find((c) => c[1] === item)?.[0] ?? "";

  const index = useMemo(() => {
    const m = new Map<string, MechLine[]>();
    for (const l of lines) (m.get(l.item) ?? m.set(l.item, []).get(l.item)!).push(l);
    return m;
  }, [lines]);
  const statFor = (item: string) => mechStat(index.get(item) ?? [], item, type);

  const addLine = (item: string) => {
    if (!item) return;
    setQuote((q) => [...q, { uid: Date.now() + Math.random(), item, level: "typical", override: "" }]);
  };

  const computed = quote.map((l) => {
    const st = statFor(l.item);
    const suggested = roundMoney(pick(st.total, l.level));
    const final = l.override !== "" ? Number(l.override) || 0 : suggested;
    const status: "none" | "ok" | "out" =
      st.total.cases === 0 ? "none" : final >= st.total.low * 0.98 && final <= st.total.high * 1.02 ? "ok" : "out";
    return { l, st, suggested, final, status };
  });
  const net = computed.reduce((a, c) => a + c.final, 0);
  const q = search.trim().toLowerCase();

  return (
    <div className="space-y-5">
      <Header
        title="Mecánica"
        subtitle={`Guía basada en OT de mecánica con un solo trabajo (neto). Mano de obra a ${clp(GUIDE_RATES.mechHour)}/h. Los repuestos llevan su recargo incluido.`}
        type={type}
        setType={setType}
        types={MECH_VEHICLE_TYPES}
        onLoad={() => setLoader({ type })}
      />

      <div className={`${card} p-4 space-y-3`}>
        <h4 className="text-sm font-extrabold text-[#0f172a] dark:text-white">Evaluar trabajo</h4>
        <div className="flex flex-wrap gap-2">
          <select className={`${input} flex-1 min-w-[200px]`} value={newItem} onChange={(e) => setNewItem(e.target.value)}>
            <option value="">Elige el trabajo…</option>
            {groups.map((g) => (
              <optgroup key={g} label={g}>
                {catalog.filter((c) => c[0] === g).map((c) => (
                  <option key={c[1]} value={c[1]}>{c[1]}</option>
                ))}
              </optgroup>
            ))}
          </select>
          <button type="button" className={btnPrimary} onClick={() => addLine(newItem)} disabled={!newItem}>
            <Plus className="w-3.5 h-3.5" /> Añadir
          </button>
        </div>

        {computed.length === 0 ? (
          <p className="text-xs text-[#64748b] dark:text-[#94a3b8]">Añade trabajos aquí o haz clic en uno de la guía de abajo.</p>
        ) : (
          <div className="space-y-2">
            {computed.map(({ l, st, suggested, final, status }) => (
              <div key={l.uid} className="rounded-xl border border-[#e2e8f0] dark:border-[#1e293b] p-3 space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="text-sm font-bold text-[#0f172a] dark:text-white">{l.item}</div>
                    <div className="text-[11px] text-[#64748b] dark:text-[#94a3b8]">
                      {st.total.cases > 0
                        ? `MO ${clp(pick(st.labor, l.level))} (${(pick(st.labor, l.level) / GUIDE_RATES.mechHour).toFixed(1)} h) + repuestos ${clp(pick(st.parts, l.level))} · rango total ${clp(st.total.low)} – ${clp(st.total.high)}`
                        : "No hay precios para este trabajo (con este tipo de vehículo)."}
                    </div>
                  </div>
                  <button type="button" aria-label="Quitar" onClick={() => setQuote((p) => p.filter((x) => x.uid !== l.uid))} className="p-1.5 rounded-full hover:bg-[#f1f5f9] dark:hover:bg-[#1e293b] cursor-pointer">
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <div className="inline-flex rounded-full bg-[#f1f5f9] dark:bg-[#1e293b] p-0.5">
                    {LEVELS.map((lv) => (
                      <button
                        key={lv}
                        type="button"
                        onClick={() => setQuote((p) => p.map((x) => (x.uid === l.uid ? { ...x, level: lv, override: "" } : x)))}
                        className={`px-3 py-1 rounded-full text-[11px] font-bold cursor-pointer ${l.level === lv ? "bg-[#009fe3] text-white" : "text-[#475569] dark:text-[#94a3b8]"}`}
                      >
                        {lv === "low" ? "Bajo" : lv === "typical" ? "Típico" : "Alto"}
                      </button>
                    ))}
                  </div>
                  <label className="flex items-center gap-1.5 text-xs font-semibold text-[#475569] dark:text-[#94a3b8]">
                    Total neto
                    <input
                      className={`${input} w-28 text-right`}
                      inputMode="numeric"
                      value={l.override !== "" ? l.override : String(suggested)}
                      onChange={(e) => setQuote((p) => p.map((x) => (x.uid === l.uid ? { ...x, override: e.target.value.replace(/\D/g, "") } : x)))}
                    />
                  </label>
                  <RangeBadge cases={st.total.cases} status={status} />
                  {status !== "ok" && final > 0 && (
                    <button
                      type="button"
                      className={btnGhost}
                      onClick={() =>
                        setLoader({
                          group: groupOf(l.item),
                          item: l.item,
                          type,
                          labor: pick(st.labor, l.level),
                          parts: Math.max(0, final - pick(st.labor, l.level)),
                          price: final,
                        })
                      }
                    >
                      <PlusCircle className="w-3.5 h-3.5" /> Cargar precio
                    </button>
                  )}
                </div>
              </div>
            ))}
            <Totals net={net} />
          </div>
        )}
      </div>

      <div className={`${card} p-4 space-y-3`}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h4 className="text-sm font-extrabold text-[#0f172a] dark:text-white">Guía de precios (neto)</h4>
          <div className="relative">
            <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-[#94a3b8]" />
            <input className={`${input} pl-8`} placeholder="Buscar trabajo…" value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>
        </div>
        <p className="text-[11px] text-[#64748b] dark:text-[#94a3b8]">
          Haz clic en un trabajo para añadirlo. En gris: menos de 3 casos, solo referencia.
        </p>
        <div className="overflow-x-auto max-h-[520px] overflow-y-auto">
          <table className="w-full text-xs">
            <thead className="sticky top-0 bg-white dark:bg-[#0f1622]">
              <tr className="text-left text-[#64748b] dark:text-[#94a3b8]">
                <th className="py-1.5 pr-3">Trabajo</th>
                <th className="pr-3 text-right">Casos</th>
                <th className="pr-3 text-right">Mano de obra</th>
                <th className="pr-3 text-right">Repuestos</th>
                <th className="pr-3 text-right">Total (bajo – alto)</th>
                <th className="pr-3 text-right">Total típico</th>
              </tr>
            </thead>
            <tbody>
              {groups.map((g) => {
                const items = catalog.filter((c) => c[0] === g && (!q || c[1].toLowerCase().includes(q)));
                if (!items.length) return null;
                return [
                  <tr key={g}>
                    <td colSpan={6} className="pt-3 pb-1 text-[11px] font-extrabold uppercase tracking-wide text-[#009fe3]">{g}</td>
                  </tr>,
                  ...items.map(([, item]) => {
                    const st = statFor(item);
                    const grey = st.total.cases < 3;
                    return (
                      <tr key={item} className={`border-t border-[#e2e8f0] dark:border-[#1e293b] ${grey ? "text-[#94a3b8]" : "text-[#0f172a] dark:text-[#e2e8f0]"}`}>
                        <td className="py-1.5 pr-3 font-semibold">
                          <button type="button" onClick={() => addLine(item)} className="text-left cursor-pointer hover:text-[#009fe3]">{item}</button>
                        </td>
                        <td className="pr-3 text-right">{st.total.cases || "—"}</td>
                        <td className="pr-3 text-right">{st.total.cases ? clp(st.labor.typical) : "—"}</td>
                        <td className="pr-3 text-right">{st.total.cases ? clp(st.parts.typical) : "—"}</td>
                        <td className="pr-3 text-right">{st.total.cases ? `${clp(st.total.low)} – ${clp(st.total.high)}` : "—"}</td>
                        <td className="pr-3 text-right font-bold">{st.total.cases ? clp(st.total.typical) : "—"}</td>
                      </tr>
                    );
                  }),
                ];
              })}
            </tbody>
          </table>
        </div>
      </div>

      <div className={`${card} p-4 space-y-3`}>
        <h4 className="text-sm font-extrabold text-[#0f172a] dark:text-white">
          Precios cargados manualmente ({entries.length})
        </h4>
        {loading ? <Loader2 className="w-4 h-4 animate-spin text-[#009fe3]" /> : <ManualList domain="mech" entries={entries} onDelete={remove} />}
        {error && <p className="text-xs font-semibold text-red-600 dark:text-red-400">{error}</p>}
      </div>

      {loader && (
        <LoadPriceModal
          domain="mech"
          catalog={catalog}
          prefill={loader}
          onClose={() => setLoader(null)}
          onSaved={(e) => setEntries((p) => [...p, e])}
        />
      )}
    </div>
  );
}

/* ============================ Contenedor ============================ */
export function AdminDamageEvaluation() {
  const [sub, setSub] = useState<"dyp" | "mech">("dyp");
  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-extrabold text-[#0f172a] dark:text-white">Evaluación de daños</h2>
          <p className="text-xs text-[#64748b] dark:text-[#94a3b8]">
            Guía interna de precios (actualizada {GUIDE_GENERATED_AT}). Se alimenta con cada precio que cargues.
          </p>
        </div>
        <div className="inline-flex rounded-full bg-[#f1f5f9] dark:bg-[#1e293b] p-1">
          {(
            [
              ["dyp", "Desabolladura y Pintura", Hammer],
              ["mech", "Mecánica", Wrench],
            ] as const
          ).map(([id, label, Icon]) => (
            <button
              key={id}
              type="button"
              onClick={() => setSub(id)}
              className={`px-4 py-1.5 rounded-full text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-all ${
                sub === id ? "bg-[#009fe3] text-white shadow-sm" : "text-[#475569] dark:text-[#94a3b8]"
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {label}
            </button>
          ))}
        </div>
      </div>
      {sub === "dyp" ? <DypPanel /> : <MechPanel />}
    </div>
  );
}
