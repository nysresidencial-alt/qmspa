"use client";

import { useEffect, useMemo, useState } from "react";
import { ClipboardCopy, PlusCircle, RotateCcw, X } from "lucide-react";
import {
  DYP_CATALOG,
  DYP_SEED,
  dypStat,
  pick,
  roundMoney,
  type DypLine,
} from "@/lib/damageGuide";
import {
  BODY_LABEL,
  BODY_TO_GUIDE_TYPE,
  SEVERITY,
  SEVERITY_COLOR,
  SEVERITY_LEVEL,
  buildVehicle,
  type BodyType,
  type Severity,
} from "@/lib/vehicleModel";
import { fetchMakes, fetchModels } from "@/lib/vehicleApi";
import { VehicleViewer3D, type ViewCommand, type ViewName } from "./VehicleViewer3D";
import { VehicleViewer2D } from "./VehicleViewer2D";
import {
  LoadPriceModal,
  RangeBadge,
  Totals,
  btnGhost,
  btnPrimary,
  card,
  clp,
  input,
  useManual,
  type LoaderPrefill,
} from "./AdminDamageEvaluation";

type Decision = "pending" | "repair" | "replace";
interface DamageItem {
  severity: Severity;
  decision: Decision;
  paint: boolean;
  override: string;
}

const NO_PAINT = new Set(["Óptico delantero", "Foco trasero", "Parabrisas", "Luneta trasera"]);
const COLORS = ["#e5e7eb", "#1f2937", "#b91c1c", "#1d4ed8", "#9ca3af", "#15803d", "#f59e0b"];
const VIEWS: [ViewName, string][] = [
  ["iso", "3D"],
  ["front", "Frente"],
  ["rear", "Atrás"],
  ["left", "Izq."],
  ["right", "Der."],
  ["top", "Arriba"],
];
const YEARS = Array.from({ length: 33 }, (_, i) => 2026 - i);

function Suggest({
  value,
  onChange,
  options,
  placeholder,
}: {
  value: string;
  onChange: (v: string) => void;
  options: string[];
  placeholder: string;
}) {
  const [open, setOpen] = useState(false);
  const q = value.trim().toLowerCase();
  const list = useMemo(
    () => (q ? options.filter((o) => o.toLowerCase().includes(q)).slice(0, 8) : []),
    [options, q]
  );
  const exact = list.length === 1 && list[0].toLowerCase() === q;
  return (
    <div className="relative">
      <input
        className={`${input} w-full`}
        value={value}
        placeholder={placeholder}
        onChange={(e) => {
          onChange(e.target.value);
          setOpen(true);
        }}
        onFocus={() => setOpen(true)}
        onBlur={() => setTimeout(() => setOpen(false), 150)}
      />
      {open && list.length > 0 && !exact && (
        <ul className={`${card} absolute z-20 mt-1 w-full max-h-48 overflow-y-auto py-1 shadow-lg`}>
          {list.map((o) => (
            <li key={o}>
              <button
                type="button"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => {
                  onChange(o);
                  setOpen(false);
                }}
                className="w-full text-left px-3 py-1.5 text-sm hover:bg-[#009fe3]/10 cursor-pointer text-[#0f172a] dark:text-[#e2e8f0]"
              >
                {o}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export function AdminVehicleAssessment() {
  const { entries, setEntries } = useManual("dyp");
  const lines = useMemo<DypLine[]>(() => [...DYP_SEED, ...(entries as DypLine[])], [entries]);

  // Vehículo
  const [make, setMake] = useState("");
  const [year, setYear] = useState("");
  const [model, setModel] = useState("");
  const [version, setVersion] = useState("");
  const [plate, setPlate] = useState("");
  const [body, setBody] = useState<BodyType>("sedan");
  const [color, setColor] = useState(COLORS[0]);
  const [makes, setMakes] = useState<string[]>([]);
  const [models, setModels] = useState<string[]>([]);

  // Daños
  const [damage, setDamage] = useState<Record<string, DamageItem>>({});
  const [viewerMode, setViewerMode] = useState<"2d" | "3d">("2d");
  const [view, setView] = useState<ViewCommand>({ name: "left", nonce: 0 });
  const [hoverLabel, setHoverLabel] = useState<string | null>(null);
  const [loader, setLoader] = useState<LoaderPrefill | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    let alive = true;
    fetchMakes().then((m) => alive && setMakes(m));
    return () => {
      alive = false;
    };
  }, []);

  useEffect(() => {
    const y = Number(year);
    if (!make.trim() || !y) return;
    let alive = true;
    const t = setTimeout(() => {
      fetchModels(make.trim(), y).then((m) => alive && setModels(m));
    }, 400);
    return () => {
      alive = false;
      clearTimeout(t);
    };
  }, [make, year]);

  const vehicle = useMemo(() => buildVehicle(body), [body]);
  const partById = useMemo(() => new Map(vehicle.parts.map((p) => [p.id, p])), [vehicle]);

  // Al cambiar de carrocería se descartan las piezas que no existen en ella.
  const changeBody = (b: BodyType) => {
    const ids = new Set(buildVehicle(b).parts.map((p) => p.id));
    setBody(b);
    setDamage((d) => Object.fromEntries(Object.entries(d).filter(([id]) => ids.has(id))));
  };

  const guideType = BODY_TO_GUIDE_TYPE[body];

  const priceOf = (piece: string, work: string, level: "low" | "typical" | "high") => {
    let st = dypStat(lines, piece, work, guideType);
    let fallback = false;
    if (st.price.cases === 0) {
      st = dypStat(lines, piece, work, "Todos");
      fallback = st.price.cases > 0;
    }
    return {
      value: roundMoney(pick(st.price, level)),
      low: st.price.low,
      high: st.price.high,
      cases: st.price.cases,
      qty: pick(st.qty, level),
      fallback,
    };
  };

  const togglePart = (id: string) =>
    setDamage((d) => {
      if (d[id]) {
        const n = { ...d };
        delete n[id];
        return n;
      }
      return { ...d, [id]: { severity: "medio", decision: "pending", paint: true, override: "" } };
    });

  const patch = (id: string, p: Partial<DamageItem>) =>
    setDamage((d) => ({ ...d, [id]: { ...d[id], ...p } }));

  const rows = Object.entries(damage).map(([id, it]) => {
    const part = partById.get(id)!;
    const level = SEVERITY_LEVEL[it.severity];
    const repair = priceOf(part.piece, "Reparar", level);
    const replace = priceOf(part.piece, "Reemplazar", level);
    const effective: "repair" | "replace" = it.decision === "replace" ? "replace" : "repair";
    const main = effective === "replace" ? replace : repair;
    const mainWork = effective === "replace" ? "Reemplazar" : "Reparar";
    const mainValue = it.override !== "" ? Number(it.override) || 0 : main.value;
    const canPaint = !NO_PAINT.has(part.piece);
    const paint = canPaint && it.paint ? priceOf(part.piece, effective === "replace" ? "Pintar pieza nueva" : "Pintar", "typical") : null;
    const total = mainValue + (paint?.value ?? 0);
    const status: "none" | "ok" | "out" =
      main.cases === 0 ? "none" : mainValue >= main.low * 0.98 && mainValue <= main.high * 1.02 ? "ok" : "out";
    return { id, it, part, repair, replace, main, mainWork, mainValue, canPaint, paint, total, status };
  });

  const net = rows.reduce((a, r) => a + r.total, 0);
  const pendingCount = rows.filter((r) => r.it.decision === "pending").length;
  const damageSeverity = useMemo(() => {
    const m: Record<string, Severity> = {};
    for (const [id, v] of Object.entries(damage)) m[id] = v.severity;
    return m;
  }, [damage]);

  const groupOf = (piece: string) => DYP_CATALOG.find((c) => c[1] === piece)?.[0] ?? "Estructura";

  function summary() {
    const head = [`Evaluación de daños — ${[make, model, version, year].filter(Boolean).join(" ") || "vehículo"}${plate ? ` (${plate.toUpperCase()})` : ""}`, `Carrocería: ${BODY_LABEL[body]}`, ""];
    const body_ = rows.map(
      (r) =>
        `• ${r.part.label} — ${r.it.severity} — ${r.it.decision === "pending" ? "por definir (provisorio: reparar)" : r.mainWork}${r.paint ? " + pintura" : ""}: ${clp(r.total)}`
    );
    const foot = ["", `Neto ${clp(net)} · IVA ${clp(net * 0.19)} · Total ${clp(net * 1.19)}`, pendingCount ? `${pendingCount} pieza(s) sin definir reparar/cambiar: estimado provisorio.` : ""];
    return [...head, ...body_, ...foot].join("\n");
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(summary());
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      /* sin portapapeles */
    }
  }

  const label = "text-[11px] font-semibold text-[#475569] dark:text-[#94a3b8] space-y-1 block";

  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]">
      {/* ===== Izquierda: visor 3D ===== */}
      <div className="space-y-3 lg:sticky lg:top-24 self-start">
        <div className={`${card} p-3 space-y-3`}>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="inline-flex rounded-full bg-[#f1f5f9] dark:bg-[#1e293b] p-0.5">
              {(["2d", "3d"] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setViewerMode(m)}
                  className={`px-3 py-1 rounded-full text-[11px] font-bold cursor-pointer ${viewerMode === m ? "bg-[#0f172a] text-white dark:bg-white dark:text-[#0f172a]" : "text-[#475569] dark:text-[#94a3b8]"}`}
                >
                  {m === "2d" ? "2D (Fotos)" : "3D"}
                </button>
              ))}
            </div>
            <div className="inline-flex rounded-full bg-[#f1f5f9] dark:bg-[#1e293b] p-0.5">
              {(Object.keys(BODY_LABEL) as BodyType[]).map((b) => (
                <button
                  key={b}
                  type="button"
                  onClick={() => changeBody(b)}
                  className={`px-3 py-1 rounded-full text-[11px] font-bold cursor-pointer ${body === b ? "bg-[#009fe3] text-white" : "text-[#475569] dark:text-[#94a3b8]"}`}
                >
                  {BODY_LABEL[b]}
                </button>
              ))}
            </div>
            <div className="flex items-center gap-1.5" aria-label="Color del auto">
              {COLORS.map((c) => (
                <button
                  key={c}
                  type="button"
                  aria-label={`Color ${c}`}
                  onClick={() => setColor(c)}
                  style={{ background: c }}
                  className={`w-5 h-5 rounded-full border cursor-pointer ${color === c ? "ring-2 ring-[#009fe3] ring-offset-1" : "border-[#cbd5e1]"}`}
                />
              ))}
            </div>
          </div>

          <div className="relative rounded-xl bg-gradient-to-b from-[#eef4fa] to-[#dbe6f1] dark:from-[#0b111a] dark:to-[#162233] h-[min(58vh,520px)] min-h-[320px] overflow-hidden">
            {viewerMode === "2d" ? (
              <VehicleViewer2D
                body={body}
                make={make}
                model={model}
                year={year}
                bodyColor={color}
                damage={damageSeverity}
                view={view.name}
                onPartClick={togglePart}
                onHoverPart={setHoverLabel}
              />
            ) : (
              <VehicleViewer3D
                body={body}
                bodyColor={color}
                damage={damageSeverity}
                view={view}
                onPartClick={togglePart}
                onHoverPart={setHoverLabel}
              />
            )}
            <div className="pointer-events-none absolute top-2 left-3 text-[11px] font-semibold text-[#475569] dark:text-[#94a3b8]">
              {viewerMode === "2d"
                ? "Toca una zona del vehículo para marcarla · cambia la vista abajo"
                : "Toca una pieza para marcarla · arrastra para girar"}
            </div>
            {hoverLabel && (
              <div className="pointer-events-none absolute bottom-2 left-3 px-2.5 py-1 rounded-full bg-[#0f172a]/85 text-white text-xs font-bold">
                {hoverLabel}
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap gap-1">
              {VIEWS.filter(([v]) => viewerMode === "3d" || (v !== "iso" && v !== "top")).map(([v, l]) => {
                const active = viewerMode === "2d" && (view.name === v || ((view.name === "iso" || view.name === "top") && v === "left"));
                return (
                  <button
                    key={v}
                    type="button"
                    onClick={() => setView((p) => ({ name: v, nonce: p.nonce + 1 }))}
                    className={`px-3 h-8 rounded-full text-[11px] font-bold cursor-pointer ${
                      active
                        ? "bg-[#009fe3] text-white"
                        : "bg-[#f1f5f9] dark:bg-[#1e293b] text-[#475569] dark:text-[#94a3b8] hover:text-[#009fe3]"
                    }`}
                  >
                    {l}
                  </button>
                );
              })}
            </div>
            <div className="flex items-center gap-3 text-[11px] font-semibold text-[#475569] dark:text-[#94a3b8]">
              {SEVERITY.map((s) => (
                <span key={s} className="inline-flex items-center gap-1 capitalize">
                  <span className="w-2.5 h-2.5 rounded-full" style={{ background: SEVERITY_COLOR[s] }} />
                  {s}
                </span>
              ))}
            </div>
          </div>
          <p className="text-[11px] text-[#64748b] dark:text-[#94a3b8]">
            {viewerMode === "2d"
              ? "Vistas reales vía CarImagesAPI + zonas clickeables por carrocería conectadas a la guía de precios."
              : "Modelo referencial según carrocería (no es el modelo exacto). Las piezas coinciden con las de la guía de precios."}
          </p>
        </div>
      </div>

      {/* ===== Derecha: vehículo, daños, estimado ===== */}
      <div className="space-y-4 min-w-0">
        <div className={`${card} p-4 space-y-3`}>
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <h3 className="text-sm font-extrabold text-[#0f172a] dark:text-white">1. Vehículo</h3>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => {
                  setMake("Maxus");
                  setModel("T60");
                  setYear("2023");
                  changeBody("pickup");
                  setViewerMode("2d");
                  setView((p) => ({ name: "left", nonce: p.nonce + 1 }));
                }}
                className="text-[11px] font-bold text-[#009fe3] hover:underline cursor-pointer"
              >
                Probar Maxus T60
              </button>
              <button
                type="button"
                onClick={() => {
                  setMake(""); setYear(""); setModel(""); setVersion(""); setPlate(""); setModels([]); setDamage({});
                }}
                className="inline-flex items-center gap-1 text-[11px] font-bold text-[#64748b] hover:text-[#009fe3] cursor-pointer"
              >
                <RotateCcw className="w-3 h-3" /> Nueva evaluación
              </button>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <label className={label}>
              Marca
              <Suggest value={make} onChange={(v) => { setMake(v); setModel(""); }} options={makes} placeholder="Ej: Kia" />
            </label>
            <label className={label}>
              Año
              <select className={`${input} w-full`} value={year} onChange={(e) => { setYear(e.target.value); setModel(""); }}>
                <option value="">—</option>
                {YEARS.map((y) => (
                  <option key={y}>{y}</option>
                ))}
              </select>
            </label>
            <label className={label}>
              Modelo
              <Suggest value={model} onChange={setModel} options={models} placeholder={models.length ? "Elige o escribe" : "Escribe el modelo"} />
            </label>
            <label className={label}>
              Versión (opcional)
              <input className={`${input} w-full`} value={version} onChange={(e) => setVersion(e.target.value)} placeholder="Ej: EX 2.0" />
            </label>
            <label className={`${label} col-span-2`}>
              Patente (opcional)
              <input className={`${input} w-full uppercase`} maxLength={8} value={plate} onChange={(e) => setPlate(e.target.value)} placeholder="ABCD12" />
            </label>
          </div>
          <p className="text-[11px] text-[#64748b] dark:text-[#94a3b8]">
            Marcas y modelos desde NHTSA vPIC (gratuita). Si el modelo no aparece, escríbelo a mano. Elige la carrocería arriba, sobre el modelo 3D.
          </p>
        </div>

        <div className={`${card} p-4 space-y-3`}>
          <h3 className="text-sm font-extrabold text-[#0f172a] dark:text-white">
            2. Piezas afectadas ({rows.length})
          </h3>
          {rows.length === 0 ? (
            <p className="text-xs text-[#64748b] dark:text-[#94a3b8]">
              Toca las zonas dañadas en el modelo 3D. Cada pieza se detecta sola; después defines la gravedad.
            </p>
          ) : (
            <div className="space-y-2.5">
              {rows.map((r) => (
                <div key={r.id} className="rounded-xl border border-[#e2e8f0] dark:border-[#1e293b] p-3 space-y-2.5">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="text-sm font-bold text-[#0f172a] dark:text-white">{r.part.label}</div>
                      <div className="text-[11px] text-[#64748b] dark:text-[#94a3b8]">
                        {r.main.cases > 0
                          ? `${r.mainWork}: rango ${clp(r.main.low)} – ${clp(r.main.high)} · ${r.main.cases} casos${r.main.fallback ? " (de todos los tipos)" : ""}`
                          : `Sin datos de “${r.mainWork}” para esta pieza`}
                      </div>
                    </div>
                    <button type="button" aria-label="Quitar pieza" onClick={() => togglePart(r.id)} className="p-1.5 rounded-full hover:bg-[#f1f5f9] dark:hover:bg-[#1e293b] cursor-pointer">
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                    <div className="inline-flex rounded-full bg-[#f1f5f9] dark:bg-[#1e293b] p-0.5">
                      {SEVERITY.map((s) => (
                        <button
                          key={s}
                          type="button"
                          onClick={() => patch(r.id, { severity: s, override: "" })}
                          className={`px-3 py-1 rounded-full text-[11px] font-bold capitalize cursor-pointer ${r.it.severity === s ? "text-white" : "text-[#475569] dark:text-[#94a3b8]"}`}
                          style={r.it.severity === s ? { background: SEVERITY_COLOR[s] } : undefined}
                        >
                          {s}
                        </button>
                      ))}
                    </div>
                    <div className="inline-flex rounded-full bg-[#f1f5f9] dark:bg-[#1e293b] p-0.5">
                      {(
                        [
                          ["pending", "Por consultar"],
                          ["repair", "Reparar"],
                          ["replace", "Cambiar"],
                        ] as [Decision, string][]
                      ).map(([d, l]) => (
                        <button
                          key={d}
                          type="button"
                          onClick={() => patch(r.id, { decision: d, override: "" })}
                          className={`px-3 py-1 rounded-full text-[11px] font-bold cursor-pointer ${r.it.decision === d ? "bg-[#009fe3] text-white" : "text-[#475569] dark:text-[#94a3b8]"}`}
                        >
                          {l}
                        </button>
                      ))}
                    </div>
                    {r.canPaint && (
                      <label className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#475569] dark:text-[#94a3b8] cursor-pointer">
                        <input type="checkbox" checked={r.it.paint} onChange={(e) => patch(r.id, { paint: e.target.checked })} />
                        Pintar
                      </label>
                    )}
                  </div>

                  {r.it.decision === "pending" && (
                    <p className="text-[11px] text-amber-700 dark:text-amber-400">
                      Pendiente de la respuesta del {r.part.piece === "Parabrisas" ? "proveedor" : "desabollador"}: por ahora se estima como reparar
                      ({clp(r.repair.value)}); cambiar costaría {clp(r.replace.value)}.
                    </p>
                  )}

                  <div className="flex flex-wrap items-center gap-2">
                    <label className="flex items-center gap-1.5 text-xs font-semibold text-[#475569] dark:text-[#94a3b8]">
                      {r.mainWork}
                      <input
                        className={`${input} w-28 text-right`}
                        inputMode="numeric"
                        value={r.it.override !== "" ? r.it.override : String(r.main.value)}
                        onChange={(e) => patch(r.id, { override: e.target.value.replace(/\D/g, "") })}
                      />
                    </label>
                    {r.paint && <span className="text-xs text-[#64748b] dark:text-[#94a3b8]">+ pintura {clp(r.paint.value)}</span>}
                    <span className="ml-auto text-sm font-extrabold text-[#009fe3]">{clp(r.total)}</span>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <RangeBadge cases={r.main.cases} status={r.status} />
                    {r.status !== "ok" && r.mainValue > 0 && (
                      <button
                        type="button"
                        className={btnGhost}
                        onClick={() =>
                          setLoader({ group: groupOf(r.part.piece), item: r.part.piece, work: r.mainWork, type: guideType, qty: r.main.qty, price: r.mainValue })
                        }
                      >
                        <PlusCircle className="w-3.5 h-3.5" /> Cargar precio
                      </button>
                    )}
                    {r.status === "none" && r.mainValue === 0 && (
                      <button
                        type="button"
                        className={btnGhost}
                        onClick={() => setLoader({ group: groupOf(r.part.piece), item: r.part.piece, work: r.mainWork, type: guideType })}
                      >
                        <PlusCircle className="w-3.5 h-3.5" /> Cargar precio
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className={`${card} p-4 space-y-2`}>
          <h3 className="text-sm font-extrabold text-[#0f172a] dark:text-white">3. Estimado</h3>
          {rows.length === 0 ? (
            <p className="text-xs text-[#64748b] dark:text-[#94a3b8]">Aún no hay piezas marcadas.</p>
          ) : (
            <>
              <Totals net={net} />
              {pendingCount > 0 && (
                <p className="text-[11px] text-amber-700 dark:text-amber-400 text-right">
                  Provisorio: {pendingCount} pieza(s) sin definir reparar o cambiar.
                </p>
              )}
              <div className="flex justify-end pt-1">
                <button type="button" onClick={copy} className={btnPrimary}>
                  <ClipboardCopy className="w-3.5 h-3.5" />
                  {copied ? "¡Copiado!" : "Copiar resumen"}
                </button>
              </div>
            </>
          )}
        </div>
      </div>

      {loader && (
        <LoadPriceModal
          domain="dyp"
          catalog={DYP_CATALOG}
          prefill={loader}
          onClose={() => setLoader(null)}
          onSaved={(e) => setEntries((p) => [...p, e])}
        />
      )}
    </div>
  );
}
