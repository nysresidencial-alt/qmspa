"use client";

import { useState } from "react";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import { ShieldCheck, Flame, Wrench, ArrowRight } from "lucide-react";

const processBeats = [
  {
    id: "danado",
    num: "01",
    label: "INGRESO",
    detail: "Recepción técnica con inventario fotográfico, scanner OBD-II y presupuesto transparente.",
  },
  {
    id: "chapa",
    num: "02",
    label: "CHAPA",
    detail: "Enderezado estructural en cancha de estiraje y cuadratura milimétrica de carrocería.",
  },
  {
    id: "pintura",
    num: "03",
    label: "PINTURA",
    detail: "Tintometría computarizada OEM y aplicación en cabina presurizada al horno a 60 °C.",
  },
  {
    id: "pulido",
    num: "04",
    label: "PULIDO",
    detail: "Corrección de barniz, pulido espejo y sellado cerámico de protección UV.",
  },
  {
    id: "terminado",
    num: "05",
    label: "TERMINADO",
    detail: "Control de calidad final, prueba en ruta y entrega garantizada en 9 Norte 1040.",
  },
];

export function Hero() {
  const [activeBeat, setActiveBeat] = useState("terminado");

  return (
    <section
      id="top"
      className="relative min-h-[92svh] flex flex-col justify-between pt-32 sm:pt-36 pb-12 sm:pb-16 bg-[#0b111a] text-white transition-colors overflow-hidden"
    >
      {/* Background Canvas: Retouched QM Workshop Facade + Dark Atmospheric Overlay */}
      <div className="absolute inset-0 pointer-events-none select-none z-0 overflow-hidden">
        <Image
          src="/local-qm-hero.jpg"
          alt="Fachada del taller Quality Maule SpA en Talca"
          fill
          priority
          sizes="100vw"
          className="object-cover object-center opacity-[0.55] brightness-[0.88] contrast-[1.06] scale-[1.01]"
        />

        {/* Dark architectural gradient veils for crisp legibility */}
        <div className="absolute inset-0 bg-gradient-to-r from-[#090d12]/85 via-[#090d12]/52 to-[#090d12]/22" />
        <div className="absolute inset-0 bg-gradient-to-b from-[#090d12]/45 via-transparent to-[#090d12]/78" />

        {/* Subtle ambient cyan glow */}
        <div className="absolute -top-24 right-0 w-[560px] h-[560px] bg-[#009fe3]/15 rounded-full blur-[140px]" />
      </div>

      <div className="max-w-[1320px] mx-auto px-4 sm:px-8 w-full relative z-10 my-auto">
        <div className="max-w-3xl">
          {/* Brand Pill */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="inline-flex items-center gap-2 px-3 py-1 rounded-md text-[11px] font-bold tracking-[0.14em] uppercase text-[#38bdf8] bg-[#009fe3]/15 border border-[#009fe3]/30 backdrop-blur-xs mb-5"
          >
            <span className="w-1.5 h-1.5 rounded-full bg-[#38bdf8]" />
            <span>QUALITY MAULE · TALCA, CHILE</span>
          </motion.div>

          {/* Formal High-Contrast Display Title */}
          <h1 className="text-[38px] sm:text-6xl lg:text-[74px] font-extrabold tracking-[-0.03em] leading-[1.02] mb-5 sm:mb-6">
            <span className="block overflow-hidden">
              <motion.span
                initial={{ y: "100%" }}
                animate={{ y: 0 }}
                transition={{ duration: 0.6, delay: 0.05, ease: [0.22, 1, 0.36, 1] }}
                className="block text-white"
              >
                Devolvemos
              </motion.span>
            </span>
            <span className="block overflow-hidden">
              <motion.span
                initial={{ y: "100%" }}
                animate={{ y: 0 }}
                transition={{ duration: 0.6, delay: 0.14, ease: [0.22, 1, 0.36, 1] }}
                className="block text-[#38bdf8] mt-1"
              >
                la vida a tu vehículo
              </motion.span>
            </span>
          </h1>

          {/* Subtitle */}
          <motion.p
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="text-base sm:text-lg text-slate-200 font-medium mb-7 max-w-2xl leading-relaxed"
          >
            Mecánica integral, desabolladura y pintura en cabina presurizada al horno 60°C. Precisión técnica y tintometría oficial en calle 9 Norte #1040, Talca.
          </motion.p>

          {/* Feature Pills */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.36, ease: [0.22, 1, 0.36, 1] }}
            className="flex flex-wrap gap-2.5 mb-8"
          >
            <a
              href="#services"
              className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 backdrop-blur-xs border border-white/15 text-xs font-semibold text-slate-100 hover:border-[#38bdf8] transition-colors"
            >
              <Wrench className="w-3.5 h-3.5 text-[#38bdf8]" />
              <span>División Mecánica & Scanner</span>
            </a>
            <a
              href="#services"
              className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 backdrop-blur-xs border border-white/15 text-xs font-semibold text-slate-100 hover:border-[#38bdf8] transition-colors"
            >
              <Flame className="w-3.5 h-3.5 text-[#38bdf8]" />
              <span>Cabina al Horno 60°C & Desabolladura</span>
            </a>
            <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/10 backdrop-blur-xs border border-white/15 text-xs font-semibold text-slate-100">
              <ShieldCheck className="w-3.5 h-3.5 text-[#38bdf8]" />
              <span>Tintometría OEM computarizada</span>
            </div>
          </motion.div>

          {/* CTAs */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.32, ease: [0.22, 1, 0.36, 1] }}
            className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3 sm:gap-3.5"
          >
            <a
              href="#booking"
              className="h-[48px] px-7 rounded-xl font-bold text-sm text-white bg-[#009fe3] hover:bg-[#0088c6] transition-all flex items-center justify-center gap-2 shadow-sm active:scale-[0.98]"
            >
              <span>Reservar hora en taller</span>
              <ArrowRight className="w-4 h-4" />
            </a>
            <a
              href="#cases"
              className="h-[48px] px-6 rounded-xl font-bold text-sm text-white border border-white/25 hover:border-[#38bdf8] transition-all flex items-center justify-center active:scale-[0.98] bg-white/10 backdrop-blur-xs"
            >
              Ver nuestros trabajos
            </a>
          </motion.div>
        </div>
      </div>

      {/* Bottom Bar: Interactive Process Beats & Desliza Cue */}
      <div className="max-w-[1320px] mx-auto px-4 sm:px-8 w-full relative z-10 pt-7 sm:pt-10 border-t border-white/15 space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          {/* Process Beats Sequence */}
          <div className="flex items-center gap-2 sm:gap-3 overflow-x-auto no-scrollbar pb-1 sm:pb-0">
            <span className="text-[10px] font-bold tracking-widest uppercase text-slate-400 mr-1 hidden md:inline">
              PROCESO:
            </span>
            {processBeats.map((beat) => {
              const isActive = activeBeat === beat.id;
              return (
                <button
                  key={beat.id}
                  type="button"
                  onClick={() => setActiveBeat(beat.id)}
                  className={`relative inline-flex items-center gap-1.5 text-xs font-bold tracking-wider uppercase px-3 py-1.5 rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                    isActive
                      ? "text-white"
                      : "text-slate-300 hover:text-white bg-white/8 border border-white/15"
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="heroBeatIndicator"
                      className="absolute inset-0 bg-[#009fe3] rounded-lg shadow-sm"
                      transition={{ type: "spring", stiffness: 380, damping: 30 }}
                    />
                  )}
                  <span className="relative z-10 text-[10px] font-mono opacity-80">{beat.num}</span>
                  <span className="relative z-10">{beat.label}</span>
                </button>
              );
            })}
          </div>

          {/* Scroll cue */}
          <div className="hidden lg:flex items-center gap-3 text-[10px] font-bold tracking-[0.2em] text-slate-300 uppercase">
            <span className="w-[1.5px] h-6 bg-white/20 relative overflow-hidden block">
              <span className="absolute inset-0 bg-[#38bdf8] animate-ar-cue" />
            </span>
            <span>DESLIZA</span>
          </div>
        </div>

        {/* Active Stage Technical Summary */}
        <AnimatePresence mode="wait">
          {processBeats
            .filter((b) => b.id === activeBeat)
            .map((beat) => (
              <motion.p
                key={beat.id}
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                className="text-xs sm:text-[13px] font-medium text-slate-300"
              >
                <span className="font-mono font-semibold text-[#38bdf8] mr-2">
                  {beat.num} · {beat.label}:
                </span>
                {beat.detail}
              </motion.p>
            ))}
        </AnimatePresence>
      </div>
    </section>
  );
}
