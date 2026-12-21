"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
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
          <h2 className="text-xl font-bold tracking-tight text-[#0f172a] dark:text-white">
            Evaluación de daños
          </h2>
          <p className="text-xs text-[#64748b] dark:text-[#94a3b8]">
            Guía interna de precios (actualizada{" "}
            <span className="font-mono">{GUIDE_GENERATED_AT}</span>). Se alimenta con cada precio que cargues.
          </p>
        </div>
        <div className="inline-flex rounded-xl bg-[#f1f5f9] dark:bg-[#161e2c] border border-[#e2e8f0] dark:border-[#1e293b] p-1">
          {tabs.map(([id, label, Icon]) => {
            const isActive = sub === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setSub(id)}
                className={`relative px-3.5 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-colors ${
                  isActive
                    ? "text-white"
                    : "text-[#475569] dark:text-[#94a3b8] hover:text-[#0f172a] dark:hover:text-white"
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="damageSubTabIndicator"
                    className="absolute inset-0 bg-[#009fe3] rounded-lg shadow-xs"
                    transition={{ type: "spring", stiffness: 400, damping: 32 }}
                  />
                )}
                <Icon className="w-3.5 h-3.5 relative z-10" />
                <span className="relative z-10">{label}</span>
              </button>
            );
          })}
        </div>
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={sub}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
        >
          {sub === "assess" && <AdminVehicleAssessment />}
          {sub === "dyp" && <DypPanel />}
          {sub === "mech" && <MechPanel />}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
