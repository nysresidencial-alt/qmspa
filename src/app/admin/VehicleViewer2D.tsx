"use client";

import { useEffect, useMemo, useState } from "react";
import { Loader2, ImageOff } from "lucide-react";
import { SEVERITY_COLOR, type BodyType, type Severity } from "@/lib/vehicleModel";
import type { ViewName } from "./VehicleViewer3D";

export type View2D = "left" | "right" | "front" | "rear";

interface ZoneDef {
  id: string;
  label: string;
  pts: [number, number][];
}

interface Props {
  body: BodyType;
  make: string;
  model: string;
  year: string;
  bodyColor: string;
  damage: Record<string, Severity>;
  view: ViewName;
  onPartClick: (partId: string) => void;
  onHoverPart?: (label: string | null) => void;
}

const mirrorPts = (pts: [number, number][]): [number, number][] =>
  pts.map(([x, y]) => [1000 - x, y]);

const swapSideId = (id: string) =>
  id.endsWith("_izq") ? id.replace(/_izq$/, "_der") : id.endsWith("_der") ? id.replace(/_der$/, "_izq") : id;

const swapSideLabel = (label: string) =>
  label.includes("izq.") ? label.replace("izq.", "der.") : label.includes("der.") ? label.replace("der.", "izq.") : label;

function zonesFor(view: View2D, body: BodyType): ZoneDef[] {
  const rearBoxId = body === "pickup" ? "caja" : "costado_izq";
  const rearBoxLabel = body === "pickup" ? "Pick up (caja)" : "Costado izq.";
  const tailgateId = body === "pickup" ? "caja" : body === "sedan" ? "maleta" : "portalon";
  const tailgateLabel = body === "pickup" ? "Pick up (caja)" : body === "sedan" ? "Maleta" : "Portalón";

  const leftZones: ZoneDef[] = [
    { id: "parachoque_del", label: "Parachoque delantero", pts: [[24, 330], [108, 330], [108, 445], [28, 435]] },
    { id: "optico_izq", label: "Óptico delantero izq.", pts: [[34, 298], [116, 298], [116, 342], [34, 342]] },
    { id: "capot", label: "Capot", pts: [[52, 260], [275, 240], [280, 278], [48, 296]] },
    { id: "tapabarro_izq", label: "Tapabarro izq.", pts: [[102, 275], [282, 270], [282, 412], [235, 412], [218, 355], [142, 355], [118, 412], [102, 412]] },
    { id: "parabrisas", label: "Parabrisas", pts: [[274, 244], [385, 184], [404, 198], [295, 266]] },
    { id: "techo", label: "Techo", pts: [[384, 172], [678, 172], [678, 198], [384, 198]] },
    { id: "puerta_del_izq", label: "Puerta delantera izq.", pts: [[284, 198], [484, 198], [484, 428], [284, 428]] },
    ...(body !== "van"
      ? [{ id: "puerta_tras_izq", label: "Puerta trasera izq.", pts: [[486, 198], [674, 198], [674, 428], [486, 428]] as [number, number][] }]
      : []),
    { id: "espejo_izq", label: "Espejo izq.", pts: [[292, 242], [348, 242], [348, 286], [292, 286]] },
    { id: "zocalo_izq", label: "Zócalo izq.", pts: [[268, 428], [676, 428], [676, 462], [268, 462]] },
    { id: rearBoxId, label: rearBoxLabel, pts: [[676, 248], [945, 262], [935, 422], [820, 422], [800, 355], [718, 355], [696, 422], [676, 422]] },
    { id: "foco_izq", label: "Foco trasero izq.", pts: [[922, 280], [966, 280], [966, 362], [922, 362]] },
    { id: "parachoque_tras", label: "Parachoque trasero", pts: [[908, 366], [974, 366], [974, 434], [908, 434]] },
  ];

  if (view === "left") return leftZones;

  if (view === "right") {
    return leftZones.map((z) => ({
      id: swapSideId(z.id),
      label: swapSideLabel(z.label),
      pts: mirrorPts(z.pts),
    }));
  }

  if (view === "front") {
    return [
      { id: "techo", label: "Techo", pts: [[332, 72], [668, 72], [668, 108], [332, 108]] },
      { id: "parabrisas", label: "Parabrisas", pts: [[286, 108], [714, 108], [728, 218], [272, 218]] },
      { id: "capot", label: "Capot", pts: [[235, 218], [765, 218], [745, 304], [255, 304]] },
      { id: "espejo_der", label: "Espejo der.", pts: [[202, 174], [274, 174], [274, 232], [202, 232]] },
      { id: "espejo_izq", label: "Espejo izq.", pts: [[726, 174], [798, 174], [798, 232], [726, 232]] },
      { id: "optico_der", label: "Óptico delantero der.", pts: [[212, 274], [332, 274], [332, 342], [212, 342]] },
      { id: "optico_izq", label: "Óptico delantero izq.", pts: [[668, 274], [788, 274], [788, 342], [668, 342]] },
      { id: "tapabarro_der", label: "Tapabarro der.", pts: [[192, 336], [248, 336], [248, 475], [192, 475]] },
      { id: "tapabarro_izq", label: "Tapabarro izq.", pts: [[752, 336], [808, 336], [808, 475], [752, 475]] },
      { id: "parachoque_del", label: "Parachoque delantero", pts: [[228, 304], [772, 304], [772, 535], [228, 535]] },
    ];
  }

  // rear
  return [
    { id: "techo", label: "Techo", pts: [[322, 66], [678, 66], [678, 102], [322, 102]] },
    { id: "luneta", label: "Luneta trasera", pts: [[292, 102], [708, 102], [718, 194], [282, 194]] },
    { id: "espejo_izq", label: "Espejo izq.", pts: [[230, 172], [276, 172], [276, 212], [230, 212]] },
    { id: "espejo_der", label: "Espejo der.", pts: [[724, 172], [770, 172], [770, 212], [724, 212]] },
    { id: "foco_izq", label: "Foco trasero izq.", pts: [[216, 228], [276, 228], [276, 366], [216, 366]] },
    { id: "foco_der", label: "Foco trasero der.", pts: [[724, 228], [784, 228], [784, 366], [724, 366]] },
    { id: tailgateId, label: tailgateLabel, pts: [[276, 194], [724, 194], [724, 390], [276, 390]] },
    { id: "parachoque_tras", label: "Parachoque trasero", pts: [[210, 390], [790, 390], [790, 492], [210, 492]] },
  ];
}

export function VehicleViewer2D({
  body,
  make,
  model,
  year,
  bodyColor,
  damage,
  view,
  onPartClick,
  onHoverPart,
}: Props) {
  const activeView: View2D = view === "right" || view === "front" || view === "rear" ? view : "left";
  const [views, setViews] = useState<Record<View2D, string> | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  useEffect(() => {
    const mk = make.trim();
    const md = model.trim();
    if (!mk || !md) {
      setViews(null);
      setError(null);
      return;
    }

    let alive = true;
    const timer = setTimeout(async () => {
      setLoading(true);
      setError(null);
      try {
        const params = new URLSearchParams({ make: mk, model: md, color: bodyColor });
        if (year.trim()) params.set("year", year.trim());
        const res = await fetch(`/api/admin/vehicle-images?${params.toString()}`);
        const data = (await res.json()) as { views?: Record<View2D, string>; error?: string };
        if (!alive) return;
        if (!res.ok || !data.views) {
          setViews(null);
          setError(data.error || "No se encontraron imágenes para este modelo.");
        } else {
          setViews(data.views);
        }
      } catch {
        if (alive) {
          setViews(null);
          setError("Error de red al cargar las vistas del vehículo.");
        }
      } finally {
        if (alive) setLoading(false);
      }
    }, 350);

    return () => {
      alive = false;
      clearTimeout(timer);
    };
  }, [make, model, year, bodyColor]);

  const zones = useMemo(() => zonesFor(activeView, body), [activeView, body]);
  const imgUrl = views?.[activeView];

  if (!make.trim() || !model.trim()) {
    return (
      <div className="w-full h-full flex flex-col items-center justify-center text-center p-6 gap-2 text-[#475569] dark:text-[#94a3b8]">
        <p className="text-sm font-bold text-[#0f172a] dark:text-white">
          Selecciona marca y modelo para cargar las vistas 2D
        </p>
        <p className="text-xs max-w-sm">
          Usa el botón <span className="font-bold text-[#009fe3]">Probar Maxus T60</span> o elige el vehículo en el panel derecho.
        </p>
      </div>
    );
  }

  return (
    <div className="relative w-full h-full flex items-center justify-center select-none p-3">
      {loading && (
        <div className="absolute inset-0 z-20 flex items-center justify-center bg-white/60 dark:bg-[#0b111a]/70 backdrop-blur-[1px]">
          <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-full bg-white dark:bg-[#0f1622] shadow text-xs font-bold text-[#0f172a] dark:text-white">
            <Loader2 className="w-4 h-4 animate-spin text-[#009fe3]" />
            Cargando vistas de {make} {model}...
          </div>
        </div>
      )}

      {error && !loading && (
        <div className="flex flex-col items-center gap-2 text-center p-6 text-[#64748b] dark:text-[#94a3b8]">
          <ImageOff className="w-7 h-7 opacity-60" />
          <p className="text-xs font-semibold">{error}</p>
          <p className="text-[11px]">Puedes cambiar al modo 3D arriba mientras tanto.</p>
        </div>
      )}

      {imgUrl && (
        <div className="relative w-full max-w-[680px] aspect-[3/2]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={imgUrl}
            alt={`${make} ${model} (${activeView})`}
            className="w-full h-full object-contain pointer-events-none"
          />
          <svg
            viewBox="0 0 1000 666"
            className="absolute inset-0 w-full h-full"
            preserveAspectRatio="xMidYMid meet"
          >
            {zones.map((z) => {
              const sev = damage[z.id];
              const isHover = hoveredId === z.id;
              const sevColor = sev ? SEVERITY_COLOR[sev] : null;
              const points = z.pts.map(([x, y]) => `${x},${y}`).join(" ");
              return (
                <polygon
                  key={z.id}
                  points={points}
                  onClick={() => onPartClick(z.id)}
                  onMouseEnter={() => {
                    setHoveredId(z.id);
                    onHoverPart?.(z.label);
                  }}
                  onMouseLeave={() => {
                    setHoveredId((cur) => (cur === z.id ? null : cur));
                    onHoverPart?.(null);
                  }}
                  fill={
                    sevColor
                      ? sevColor
                      : isHover
                        ? "#009fe3"
                        : "#009fe3"
                  }
                  fillOpacity={sevColor ? (isHover ? 0.55 : 0.4) : isHover ? 0.24 : 0.04}
                  stroke={sevColor ?? (isHover ? "#009fe3" : "rgba(15,23,42,0.18)")}
                  strokeWidth={sevColor ? 3 : isHover ? 2.5 : 1}
                  strokeDasharray={sevColor || isHover ? undefined : "6 4"}
                  className="cursor-pointer transition-all duration-150"
                />
              );
            })}
          </svg>
        </div>
      )}
    </div>
  );
}
