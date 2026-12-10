"use client";

import { useId, useState } from "react";
import { motion, useReducedMotion, AnimatePresence } from "framer-motion";
import { AnimatedNumber } from "./AnimatedNumber";

export interface LiquidOilGaugeProps {
  label: string;
  code: string;
  /** Display liters in inventory (includes any post-catalog restock). Can be negative if un-restocked. */
  remainingLiters: number;
  /** Real capacity in liters ONLY when defined by data (e.g. 208L barrel). Null if unknown. */
  capacityLiters: number | null;
  /** Real OT liters consumed in active window */
  consumedLiters: number;
  /** Label for consumed metric (e.g. "Consumido" or "Barril ant.") */
  consumedLabel?: string;
  lastRestockDate: string | null;
  lastRestockInvoice: string | null;
  dailyRate: number;
  estimatedDaysLeft: number | null;
  leakageLiters?: number;
  stockNote?: string | null;
  prevBarrelNote?: string | null;
  tone?: "emerald" | "cyan";
  onSelect?: () => void;
  isSelected?: boolean;
}

export function LiquidOilGauge({
  label,
  code,
  remainingLiters,
  capacityLiters,
  consumedLiters,
  consumedLabel = "Consumido",
  lastRestockDate,
  lastRestockInvoice,
  dailyRate,
  estimatedDaysLeft,
  leakageLiters = 0,
  stockNote = null,
  prevBarrelNote = null,
  tone = "emerald",
  onSelect,
  isSelected = false,
}: LiquidOilGaugeProps) {
  const uid = useId().replace(/:/g, "");
  const prefersReduced = useReducedMotion();
  const [hovered, setHovered] = useState(false);

  const isNegative = remainingLiters < 0;
  const physicalDisplay = isNegative ? 0 : remainingLiters;
  const hasRealCapacity = capacityLiters !== null && capacityLiters > 0;
  const rawPct = hasRealCapacity
    ? Math.max(0, Math.min(100, (physicalDisplay / capacityLiters) * 100))
    : null;

  const visualFillPct = isNegative
    ? 4
    : rawPct !== null
    ? rawPct
    : physicalDisplay > 0
    ? 36
    : 4;

  const isCritical = isNegative || physicalDisplay <= 0 || (rawPct !== null && rawPct <= 15);

  const palette = isCritical
    ? {
        top: "#f87171",
        mid: "#ef4444",
        bottom: "#dc2626",
        backWave: "rgba(239, 68, 68, 0.28)",
        dot: "bg-red-500",
        statusText: "text-red-600 dark:text-red-400",
        statusLabel: isNegative ? "Descuadre" : "Crítico",
      }
    : tone === "cyan"
    ? {
        top: "#38bdf8",
        mid: "#009fe3",
        bottom: "#0284c7",
        backWave: "rgba(0, 159, 227, 0.25)",
        dot: "bg-[#009fe3]",
        statusText: "text-[#009fe3] dark:text-[#38bdf8]",
        statusLabel: "Óptimo",
      }
    : {
        top: "#34d399",
        mid: "#10b981",
        bottom: "#059669",
        backWave: "rgba(16, 185, 129, 0.25)",
        dot: "bg-emerald-500",
        statusText: "text-emerald-600 dark:text-emerald-400",
        statusLabel: "Operativo",
      };

  const tankTopY = 18;
  const tankHeight = 128;
  const targetLiquidY = tankTopY + tankHeight * (1 - visualFillPct / 100);
  const adjustedPhysical = Math.round((remainingLiters - leakageLiters) * 10) / 10;

  return (
    <motion.div
      layout
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onClick={onSelect}
      whileHover={prefersReduced ? undefined : { y: -2 }}
      transition={{ duration: 0.18 }}
      className={`relative group rounded-2xl p-4 border transition-all cursor-pointer select-none bg-[var(--surface)] ${
        isSelected
          ? "border-[#009fe3] ring-2 ring-[#009fe3]/15"
          : "border-[var(--line)] hover:border-[var(--line-strong)]"
      }`}
    >
      {/* Top quiet metadata bar */}
      <div className="flex items-center justify-between gap-2 mb-3">
        <span className="text-[11px] font-mono font-medium text-[var(--text-2)] tracking-tight">
          {code}
        </span>
        <span className={`inline-flex items-center gap-1.5 text-[11px] font-medium ${palette.statusText}`}>
          <span className={`w-1.5 h-1.5 rounded-full ${palette.dot}`} />
          <span>{palette.statusLabel}</span>
        </span>
      </div>

      {/* Tank SVG + Clean Metrics */}
      <div className="flex items-center gap-4">
        <div className="relative w-[92px] h-[112px] shrink-0">
          <svg
            viewBox="0 0 140 164"
            className="w-full h-full overflow-visible"
            role="img"
            aria-label={`Nivel de ${label}: ${physicalDisplay} litros`}
          >
            <defs>
              <clipPath id={`tank-clip-${uid}`}>
                <rect x="14" y="18" width="112" height="128" rx="22" ry="22" />
              </clipPath>

              <linearGradient id={`oil-grad-${uid}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={palette.top} />
                <stop offset="55%" stopColor={palette.mid} />
                <stop offset="100%" stopColor={palette.bottom} />
              </linearGradient>

              <linearGradient id={`glass-shine-${uid}`} x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#ffffff" stopOpacity="0.26" />
                <stop offset="24%" stopColor="#ffffff" stopOpacity="0.04" />
                <stop offset="100%" stopColor="#0f172a" stopOpacity="0.08" />
              </linearGradient>
            </defs>

            {/* Drum cap */}
            <rect
              x="46"
              y="8"
              width="48"
              height="8"
              rx="4"
              className="fill-[#cbd5e1] dark:fill-[#334155]"
            />

            {/* Outer body */}
            <rect
              x="12"
              y="16"
              width="116"
              height="132"
              rx="24"
              ry="24"
              className="fill-[#f8fafc] dark:fill-[#0d131d] stroke-[#e2e8f0] dark:stroke-[#232f42]"
              strokeWidth="2"
            />

            {/* Liquid */}
            <g clipPath={`url(#tank-clip-${uid})`}>
              <motion.g
                initial={{ y: tankTopY + tankHeight }}
                animate={{ y: targetLiquidY }}
                transition={
                  prefersReduced
                    ? { duration: 0 }
                    : { duration: 0.72, ease: [0.22, 1, 0.36, 1] }
                }
              >
                <g className="animate-oil-wave-back">
                  <path
                    d="M 0 0 Q 28 -6 56 0 T 112 0 T 168 0 T 224 0 T 280 0 V 150 H 0 Z"
                    fill={palette.backWave}
                  />
                </g>
                <g className="animate-oil-wave-front">
                  <path
                    d="M 0 2 Q 28 7 56 2 T 112 2 T 168 2 T 224 2 T 280 2 V 150 H 0 Z"
                    fill={`url(#oil-grad-${uid})`}
                  />
                </g>
              </motion.g>

              {[0.25, 0.5, 0.75].map((ratio) => {
                const y = tankTopY + tankHeight * ratio;
                return (
                  <line
                    key={ratio}
                    x1="18"
                    y1={y}
                    x2="28"
                    y2={y}
                    stroke="currentColor"
                    strokeOpacity="0.22"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                  />
                );
              })}

              <rect
                x="14"
                y="18"
                width="112"
                height="128"
                rx="22"
                fill={`url(#glass-shine-${uid})`}
              />
            </g>

            {/* Centered readout pill */}
            <g>
              <rect
                x="26"
                y="62"
                width="88"
                height="40"
                rx="11"
                className="fill-white/92 dark:fill-[#0b1018]/86"
              />
              <text
                x="70"
                y="81"
                textAnchor="middle"
                className="fill-[#0f172a] dark:fill-white font-bold"
                style={{ fontSize: "15.5px", fontVariantNumeric: "tabular-nums" }}
              >
                {isNegative
                  ? "0 L"
                  : rawPct !== null
                  ? `${Math.round(rawPct)}%`
                  : `${physicalDisplay.toLocaleString("es-CL", { maximumFractionDigits: 1 })} L`}
              </text>
              <text
                x="70"
                y="95"
                textAnchor="middle"
                className="fill-[#64748b] dark:fill-[#94a3b8] font-medium"
                style={{ fontSize: "9.5px" }}
              >
                {isNegative
                  ? `Sist. ${remainingLiters.toLocaleString("es-CL", { maximumFractionDigits: 1 })} L`
                  : rawPct !== null
                  ? `${physicalDisplay.toLocaleString("es-CL", { maximumFractionDigits: 1 })} / ${capacityLiters} L`
                  : "Sin cap. barril"}
              </text>
            </g>
          </svg>
        </div>

        {/* Right clean data stack */}
        <div className="min-w-0 flex-1 space-y-2">
          <div>
            <h4
              className="text-[13px] font-semibold text-[var(--text)] leading-snug line-clamp-2"
              title={label}
            >
              {label}
            </h4>
            <p className="text-[11px] text-[var(--text-2)] mt-0.5">
              {lastRestockDate ? `Última carga: ${lastRestockDate}` : "Sin factura de compra"}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-2 pt-2 border-t border-[var(--line)]">
            <div>
              <span className="block text-[10px] text-[var(--text-3)]">{consumedLabel}</span>
              <span className="text-sm font-semibold text-emerald-600 dark:text-emerald-400 tabular-nums">
                <AnimatedNumber value={consumedLiters} decimals={1} suffix=" L" />
              </span>
            </div>
            <div>
              <span className="block text-[10px] text-[var(--text-3)]">Autonomía</span>
              <span className="text-sm font-semibold text-[var(--text)] tabular-nums">
                {estimatedDaysLeft !== null ? `~${estimatedDaysLeft} días` : "—"}
              </span>
            </div>
          </div>

          <div className="text-[11px] text-[var(--text-2)] flex items-center justify-between gap-2">
            {prevBarrelNote ? (
              <span className="truncate text-[var(--text-2)]" title={prevBarrelNote}>
                {prevBarrelNote}
              </span>
            ) : isNegative ? (
              <span className="text-red-600 dark:text-red-400 truncate">
                Faltan facturas en sistema
              </span>
            ) : (
              <span className="tabular-nums">
                {dailyRate.toLocaleString("es-CL", { maximumFractionDigits: 2 })} L/día
              </span>
            )}
            {leakageLiters > 0 && !isNegative && (
              <span className="font-medium text-red-600 dark:text-red-400 shrink-0 tabular-nums">
                −{leakageLiters} L fuga
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Subtle hover telemetry popover */}
      <AnimatePresence>
        {hovered && (
          <motion.div
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 2 }}
            transition={{ duration: 0.14 }}
            className="pointer-events-none absolute left-3 right-3 -bottom-1.5 translate-y-full z-30 rounded-xl bg-[#0f172a] dark:bg-[#1e293b] text-white px-3 py-2.5 text-[11px] shadow-lg border border-white/10"
          >
            <div className="flex items-center justify-between gap-2 font-medium text-[#38bdf8]">
              <span>{code}</span>
              {lastRestockInvoice && <span>Fac. {lastRestockInvoice}</span>}
            </div>
            <div className="mt-1 space-y-0.5 text-slate-200">
              {isNegative ? (
                <p>
                  Sistema marca <strong className="text-red-300">{remainingLiters.toLocaleString("es-CL")} L</strong> por salidas sin factura de compra ingresada.
                </p>
              ) : (
                <p>
                  Disponible: <strong>{remainingLiters.toLocaleString("es-CL")} L</strong>
                  {leakageLiters > 0 && (
                    <> · Físico est.: <strong className="text-red-300">{adjustedPhysical} L</strong></>
                  )}
                </p>
              )}
              {stockNote && <p className="text-[10px] text-slate-300">{stockNote}</p>}
              <p className="text-[10px] text-slate-400">Clic para filtrar el reporte.</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
