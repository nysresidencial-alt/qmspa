"use client";

import { useState } from "react";
import { ImageOff } from "lucide-react";
import { SEVERITY_COLOR, type BodyType, type Severity } from "@/lib/vehicleModel";
import { findLocalVehicle, type View2D } from "@/lib/localVehicles";
import type { ViewName } from "./VehicleViewer3D";

export type { View2D };

interface Props {
  body: BodyType;
  make: string;
  model: string;
  damage: Record<string, Severity>;
  view: ViewName;
  onPartClick: (partId: string) => void;
  onHoverPart?: (label: string | null) => void;
  onSwitchTo3D?: () => void;
}

export function VehicleViewer2D({
  make,
  model,
  damage,
  view,
  onPartClick,
  onHoverPart,
  onSwitchTo3D,
}: Props) {
  const activeView: View2D = view === "right" || view === "front" || view === "rear" ? view : "left";
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  const spec = findLocalVehicle(make, model);

  if (!make.trim() || !model.trim()) {
    return (
      <div className="w-full h-full flex flex-col items-center justify-center text-center p-6 gap-2 text-[#475569] dark:text-[#94a3b8]">
        <p className="text-sm font-bold text-[#0f172a] dark:text-white">
          Selecciona marca y modelo para ver las fotos 2D
        </p>
        <p className="text-xs max-w-sm">
          Usa el botón <span className="font-bold text-[#009fe3]">Probar Maxus T60</span> o elige el vehículo en el panel derecho.
        </p>
      </div>
    );
  }

  if (!spec) {
    return (
      <div className="w-full h-full flex flex-col items-center justify-center text-center p-6 gap-2.5 text-[#64748b] dark:text-[#94a3b8]">
        <ImageOff className="w-7 h-7 opacity-60" />
        <p className="text-xs font-semibold">
          Aún no hay fotos 2D cargadas para <span className="text-[#0f172a] dark:text-white">{make} {model}</span>.
        </p>
        {onSwitchTo3D && (
          <button
            type="button"
            onClick={onSwitchTo3D}
            className="px-3.5 py-1.5 rounded-full text-xs font-bold bg-[#009fe3] text-white hover:bg-[#0087c1] cursor-pointer"
          >
            Cambiar a visor 3D
          </button>
        )}
      </div>
    );
  }

  const asset = spec.views[activeView];
  const zones = spec.zones[activeView];

  return (
    <div className="relative w-full h-full flex items-center justify-center select-none p-4 bg-white">
      <div
        className="relative max-h-full max-w-full"
        style={{
          aspectRatio: `${asset.width} / ${asset.height}`,
          height: asset.height >= asset.width ? "100%" : "auto",
          width: asset.width > asset.height ? "100%" : "auto",
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={asset.src}
          alt={`${spec.make} ${spec.model} (${activeView})`}
          style={asset.mirror ? { transform: "scaleX(-1)" } : undefined}
          className="w-full h-full object-contain pointer-events-none"
        />
        <svg
          viewBox={`0 0 ${asset.width} ${asset.height}`}
          className="absolute inset-0 w-full h-full"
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
                fill={sevColor ?? "#009fe3"}
                fillOpacity={sevColor ? (isHover ? 0.52 : 0.36) : isHover ? 0.24 : 0.04}
                stroke={sevColor ?? (isHover ? "#009fe3" : "rgba(15,23,42,0.16)")}
                strokeWidth={sevColor ? 2.5 : isHover ? 2 : 1}
                strokeDasharray={sevColor || isHover ? undefined : "5 4"}
                className="cursor-pointer transition-all duration-150"
              />
            );
          })}
        </svg>
      </div>
    </div>
  );
}
