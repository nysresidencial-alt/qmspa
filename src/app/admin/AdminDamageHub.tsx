"use client";

import { useState } from "react";
import { Box, Hammer, Wrench } from "lucide-react";
import { GUIDE_GENERATED_AT } from "@/lib/damageGuide";
import { DypPanel, MechPanel } from "./AdminDamageEvaluation";
import { AdminVehicleAssessment } from "./AdminVehicleAssessment";

type Sub = "assess" | "dyp" | "mech";

export function AdminDamageEvaluation() {
  const [sub, setSub] = useState<Sub>("assess");
  const tabs: [Sub, string, typeof Box][] = [
    ["assess", "Evaluar vehículo 3D", Box],
    ["dyp", "Guía DyP", Hammer],
    ["mech", "Guía Mecánica", Wrench],
  ];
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
          {tabs.map(([id, label, Icon]) => (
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
      {sub === "assess" && <AdminVehicleAssessment />}
      {sub === "dyp" && <DypPanel />}
      {sub === "mech" && <MechPanel />}
    </div>
  );
}
