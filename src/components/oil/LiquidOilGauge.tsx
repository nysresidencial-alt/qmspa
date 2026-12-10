"use client";

import { useId, useState } from "react";
import { motion, useReducedMotion, AnimatePresence } from "framer-motion";
import { AnimatedNumber } from "./AnimatedNumber";

export interface LiquidOilGaugeProps {
  /** Label shown above or below the gauge */
  label: string;
  /** Product code */
  code: string;
  /** Real remaining liters in inventory (can be negative if un-restocked) */
  remainingLiters: number;
  /** Real capacity in liters ONLY when defined by data (e.g. 208L barrel). Null if unknown. */
  capacityLiters: number | null;
  /** Real liters consumed since last restock */
  consumedSinceRestock: number;
  /** Last restock date label or null */
  lastRestockDate: string | null;
  /** Last restock invoice or null */
  lastRestockInvoice: string | null;
  /** Daily consumption rate in L/day */
  dailyRate: number;
  /** Estimated days of autonomy (null if unavailable) */
  estimatedDaysLeft: number | null;
  /** Liters sold without stock deduction (leakage) */
  leakageLiters?: number;
  /** Visual color theme: emerald (primary consumption/healthy) or cyan (QM brand) */
  tone?: "emerald" | "cyan";
  /** Click handler to filter dashboard to this oil */
  onSelect?: () => void;
  /** Whether this gauge is currently selected as a filter */
  isSelected?: boolean;
}

export function LiquidOilGauge({
  label,
  code,
  remainingLiters,
  capacityLiters,
  consumedSinceRestock,
  lastRestockDate,
  lastRestockInvoice,
  dailyRate,
  estimatedDaysLeft,
  leakageLiters = 0,
  tone = "emerald",
  onSelect,
  isSelected = false,
}: LiquidOilGaugeProps) {
  const uid = useId().replace(/:/g, "");
  const prefersReduced = useReducedMotion();
  const [hovered, setHovered] = useState(false);

  // Honest percentage calculation: ONLY when real capacity exists
  const hasRealCapacity = capacityLiters !== null && capacityLiters > 0;
  const rawPct = hasRealCapacity
    ? Math.max(0, Math.min(100, (Math.max(0, remainingLiters) / capacityLiters) * 100))
    : null;

  // Visual fill level (when no real capacity, keep calm 12% subtle bottom pool without claiming %)
  const visualFillPct = rawPct !== null ? rawPct : remainingLiters > 0 ? 32 : 8;
  const isCritical = remainingLiters <= 0 || (rawPct !== null && rawPct <= 15);

  // Palette strictly follows QM rules: NO orange/amber!
  // Emerald for healthy consumption/level, QM Cyan for secondary/brand, Red ONLY for critical alert
  const palette = isCritical
    ? {
        top: "#f87171",
        mid: "#ef4444",
        bottom: "#b91c1c",
        backWave: "rgba(239, 68, 68, 0.35)",
        ring: "border-red-500/40",
        badgeBg: "bg-red-500/10 text-red-600 dark:text-red-400 border-red-500/25",
        badgeText: remainingLiters < 0 ? "Stock negativo" : "Nivel crítico",
      }
    : tone === "cyan"
    ? {
        top: "#38bdf8",
        mid: "#009fe3",
        bottom: "#0284c7",
        backWave: "rgba(0, 159, 227, 0.30)",
        ring: "border-[#009fe3]/35",
        badgeBg: "bg-[#009fe3]/10 text-[#009fe3] dark:text-[#38bdf8] border-[#009fe3]/25",
        badgeText: "Nivel óptimo",
      }
    : {
        top: "#34d399",
        mid: "#10b981",
        bottom: "#047857",
        backWave: "rgba(16, 185, 129, 0.30)",
        ring: "border-emerald-500/35",
        badgeBg: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-500/25",
        badgeText: "Nivel operativo",
      };

  // SVG viewport: 140 x 164 cylindrical tank / sight-glass silhouette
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
      transition={{ duration: 0.2 }}
      className={`relative group rounded-[20px] p-4 border transition-all cursor-pointer select-none bg-[var(--surface)] ${
        isSelected
          ? "border-[#009fe3] ring-2 ring-[#009fe3]/20 shadow-md"
          : "border-[var(--line)] hover:border-[#009fe3]/50 shadow-xs"
      }`}
    >
      {/* Top row: Code + Operational status pill */}
      <div className="flex items-center justify-between gap-2 mb-3">
        <span className="text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-md bg-[#2d3139] text-white dark:bg-[#1f2a3c] font-mono">
          {code}
        </span>
        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${palette.badgeBg}`}>
          {palette.badgeText}
        </span>
      </div>

      {/* Main layout: Animated Liquid Tank SVG + Telemetry Metrics */}
      <div className="flex items-center gap-4">
        {/* Animated Liquid Container SVG */}
        <div className="relative w-[104px] h-[126px] shrink-0">
          <svg
            viewBox="0 0 140 164"
            className="w-full h-full overflow-visible"
            role="img"
            aria-label={`Nivel de ${label}: ${remainingLiters} litros`}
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
                <stop offset="0%" stopColor="#ffffff" stopOpacity="0.32" />
                <stop offset="22%" stopColor="#ffffff" stopOpacity="0.06" />
                <stop offset="85%" stopColor="#0f172a" stopOpacity="0.04" />
                <stop offset="100%" stopColor="#0f172a" stopOpacity="0.12" />
              </linearGradient>
            </defs>

            {/* Drum top cap detail */}
            <rect
              x="44"
              y="7"
              width="52"
              height="9"
              rx="4"
              className="fill-[#cbd5e1] dark:fill-[#334155]"
            />
            <rect
              x="98"
              y="10"
              width="14"
              height="6"
              rx="2"
              className="fill-[#94a3b8] dark:fill-[#475569]"
            />

            {/* Outer tank body */}
            <rect
              x="12"
              y="16"
              width="116"
              height="132"
              rx="24"
              ry="24"
              className="fill-[#f1f5f9] dark:fill-[#0d131d] stroke-[#cbd5e1] dark:stroke-[#2a3649]"
              strokeWidth="2.5"
            />

            {/* Liquid clipped inside tank */}
            <g clipPath={`url(#tank-clip-${uid})`}>
              <motion.g
                initial={{ y: tankTopY + tankHeight }}
                animate={{ y: targetLiquidY }}
                transition={
                  prefersReduced
                    ? { duration: 0 }
                    : { duration: 0.75, ease: [0.22, 1, 0.36, 1] }
                }
              >
                {/* Back subtle wave */}
                <g className="animate-oil-wave-back">
                  <path
                    d="M 0 0 Q 28 -7 56 0 T 112 0 T 168 0 T 224 0 T 280 0 V 150 H 0 Z"
                    fill={palette.backWave}
                  />
                </g>

                {/* Front primary liquid wave */}
                <g className="animate-oil-wave-front">
                  <path
                    d="M 0 2 Q 28 8 56 2 T 112 2 T 168 2 T 224 2 T 280 2 V 150 H 0 Z"
                    fill={`url(#oil-grad-${uid})`}
                  />
                </g>
              </motion.g>

              {/* Sight-glass calibration ticks (25%, 50%, 75%) */}
              {[0.25, 0.5, 0.75].map((ratio) => {
                const y = tankTopY + tankHeight * ratio;
                return (
                  <line
                    key={ratio}
                    x1="18"
                    y1={y}
                    x2="30"
                    y2={y}
                    stroke="currentColor"
                    strokeOpacity="0.28"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                  />
                );
              })}

              {/* Glass reflection overlay */}
              <rect
                x="14"
                y="18"
                width="112"
                height="128"
                rx="22"
                fill={`url(#glass-shine-${uid})`}
              />
            </g>

            {/* Centered readout badge inside tank */}
            <g>
              <rect
                x="28"
                y="62"
                width="84"
                height="40"
                rx="11"
                className="fill-white/88 dark:fill-[#090d12]/82"
              />
              <text
                x="70"
                y="81"
                textAnchor="middle"
                className="fill-[#0f172a] dark:fill-white font-black"
                style={{ fontSize: "16px", fontVariantNumeric: "tabular-nums" }}
              >
                {rawPct !== null ? `${Math.round(rawPct)}%` : `${remainingLiters}L`}
              </text>
              <text
                x="70"
                y="95"
                textAnchor="middle"
                className="fill-[#475569] dark:fill-[#94a3b8] font-bold"
                style={{ fontSize: "9.5px" }}
              >
                {rawPct !== null
                  ? `${remainingLiters.toLocaleString("es-CL", { maximumFractionDigits: 1 })} / ${capacityLiters} L`
                  : "Sin cap. barril"}
              </text>
            </g>
          </svg>
        </div>

        {/* Right Telemetry Stack */}
        <div className="min-w-0 flex-1 space-y-2">
          <div>
            <h4
              className="text-xs sm:text-sm font-extrabold text-[var(--text)] leading-snug line-clamp-2"
              title={label}
            >
              {label}
            </h4>
            <p className="text-[11px] text-[var(--text-2)] mt-0.5">
              {lastRestockDate ? (
                <>
                  Carga: <strong className="text-[var(--text)]">{lastRestockDate}</strong>
                </>
              ) : (
                "Sin factura de carga en rango"
              )}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-2 pt-1.5 border-t border-[var(--line)]">
            <div>
              <span className="block text-[10px] font-bold uppercase text-[var(--text-3)]">
                Consumido
              </span>
              <span className="text-sm font-black text-emerald-600 dark:text-emerald-400">
                <AnimatedNumber value={consumedSinceRestock} decimals={1} suffix=" L" />
              </span>
            </div>
            <div>
              <span className="block text-[10px] font-bold uppercase text-[var(--text-3)]">
                Autonomía
              </span>
              <span className="text-sm font-black text-[var(--text)]">
                {estimatedDaysLeft !== null ? `~${estimatedDaysLeft} d` : "—"}
              </span>
            </div>
          </div>

          <div className="text-[10.5px] text-[var(--text-2)] flex items-center justify-between">
            <span>Ritmo: {dailyRate.toLocaleString("es-CL", { maximumFractionDigits: 2 })} L/día</span>
            {leakageLiters > 0 && (
              <span className="font-bold text-red-600 dark:text-red-400">
                −{leakageLiters}L fuga
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Hover Telemetry Popover */}
      <AnimatePresence>
        {hovered && (
          <motion.div
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 4 }}
            transition={{ duration: 0.16 }}
            className="pointer-events-none absolute left-3 right-3 -bottom-2 translate-y-full z-20 rounded-xl bg-[#0f172a] dark:bg-[#1e293b] text-white px-3.5 py-2.5 text-[11px] shadow-xl border border-white/10"
          >
            <div className="flex items-center justify-between gap-2 font-bold text-[#38bdf8]">
              <span>Telemetría de Depósito · {code}</span>
              {lastRestockInvoice && <span>Fac. {lastRestockInvoice}</span>}
            </div>
            <div className="mt-1 space-y-0.5 text-slate-200">
              <p>
                Stock sistema: <strong>{remainingLiters.toLocaleString("es-CL")} L</strong>
                {leakageLiters > 0 && (
                  <>
                    {" "}
                    · Físico est.: <strong className="text-red-300">{adjustedPhysical} L</strong>
                  </>
                )}
              </p>
              <p className="text-[10px] text-slate-400">
                Haz clic para filtrar todo el dashboard por este aceite.
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
