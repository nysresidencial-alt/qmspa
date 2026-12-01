"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { ShieldCheck, Flame, Wrench, Sparkles, ArrowRight } from "lucide-react";

const processBeats = [
  { id: "danado", num: "01", label: "DAÑADO" },
  { id: "chapa", num: "02", label: "CHAPA" },
  { id: "pintura", num: "03", label: "PINTURA" },
  { id: "pulido", num: "04", label: "PULIDO" },
  { id: "terminado", num: "05", label: "TERMINADO" },
];

export function Hero() {
  const [activeBeat, setActiveBeat] = useState("terminado");

  return (
    <section
      id="top"
      className="relative min-h-[96svh] flex flex-col justify-between pt-32 sm:pt-36 pb-12 sm:pb-16 bg-white dark:bg-[#090d12] transition-colors overflow-hidden"
    >
      {/* Background Tech Canvas: Clean, high-tech automotive precision without foggy wash */}
      <div className="absolute inset-0 pointer-events-none select-none z-0">
        {/* Subtle grid pattern */}
        <div className="absolute inset-0 bg-[radial-gradient(#cbd5e1_1.2px,transparent_1.2px)] [background-size:28px_28px] opacity-40 dark:opacity-10" />

        {/* Soft Ambient Light Glows */}
        <div className="absolute -top-24 right-0 w-[600px] h-[600px] bg-[#009fe3]/10 dark:bg-[#00a8f3]/15 rounded-full blur-[140px]" />
        <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-slate-200/50 dark:bg-slate-800/20 rounded-full blur-[140px]" />
      </div>

      <div className="max-w-[1320px] mx-auto px-4 sm:px-8 w-full relative z-10 my-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">
          {/* Left Block (7 cols): H1 + Value Props + CTAs */}
          <div className="lg:col-span-7 max-w-2xl">
            {/* Brand Pill */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
              className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-[11px] font-black tracking-[0.16em] uppercase text-[#009fe3] bg-[#009fe3]/10 border border-[#009fe3]/25 mb-6"
            >
              <span className="w-2 h-2 rounded-full bg-[#009fe3] animate-pulse" />
              <span>QUALITY MAULE · TALCA, CHILE</span>
            </motion.div>

            {/* Giant Title with guaranteed high contrast */}
            <h1 className="text-[42px] sm:text-7xl lg:text-[88px] font-black tracking-[-0.04em] leading-[0.95] mb-5 sm:mb-6">
              <span className="block overflow-hidden">
                <motion.span
                  initial={{ y: "105%" }}
                  animate={{ y: 0 }}
                  transition={{ duration: 0.75, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
                  className="block text-[#0f172a] dark:text-[#f8fafc]"
                >
                  Devolvemos
                </motion.span>
              </span>
              <span className="block overflow-hidden">
                <motion.span
                  initial={{ y: "105%" }}
                  animate={{ y: 0 }}
                  transition={{ duration: 0.75, delay: 0.18, ease: [0.22, 1, 0.36, 1] }}
                  className="block text-[#009fe3] mt-1"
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
              className="text-base sm:text-lg text-[#334155] dark:text-[#94a3b8] font-semibold mb-7 max-w-xl leading-relaxed"
            >
              Mecánica integral, desabolladura y pintura en cabina presurizada al horno 60°C. Precisión técnica y tintometría oficial en calle 9 Norte #1020, Talca.
            </motion.p>

            {/* Feature Pills: The Two Technical Pillars */}
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.36, ease: [0.22, 1, 0.36, 1] }}
              className="flex flex-wrap gap-2.5 mb-8"
            >
              <a
                href="#services"
                className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-slate-100 dark:bg-[#161e2c] border border-slate-200 dark:border-slate-800 text-xs font-bold text-[#1e293b] dark:text-[#e2e8f0] hover:border-[#009fe3] transition-colors"
              >
                <Wrench className="w-3.5 h-3.5 text-[#009fe3]" />
                <span>División Mecánica & Scanner</span>
              </a>
              <a
                href="#services"
                className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-slate-100 dark:bg-[#161e2c] border border-slate-200 dark:border-slate-800 text-xs font-bold text-[#1e293b] dark:text-[#e2e8f0] hover:border-[#009fe3] transition-colors"
              >
                <Flame className="w-3.5 h-3.5 text-[#009fe3]" />
                <span>Cabina al Horno 60°C & Desabolladura</span>
              </a>
              <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-slate-100 dark:bg-[#161e2c] border border-slate-200 dark:border-slate-800 text-xs font-bold text-[#1e293b] dark:text-[#e2e8f0]">
                <ShieldCheck className="w-3.5 h-3.5 text-[#009fe3]" />
                <span>Tintometría OEM computarizada</span>
              </div>
            </motion.div>

            {/* CTAs */}
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.44, ease: [0.22, 1, 0.36, 1] }}
              className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3 sm:gap-4"
            >
              <a
                href="#booking"
                className="h-[52px] px-8 rounded-full font-bold text-sm text-white bg-[#009fe3] hover:bg-[#0088c6] transition-all flex items-center justify-center gap-2 shadow-lg shadow-[#009fe3]/30 active:scale-95"
              >
                <span>Reservar hora en taller</span>
                <ArrowRight className="w-4 h-4" />
              </a>
              <a
                href="#cases"
                className="h-[52px] px-7 rounded-full font-bold text-sm text-[#0f172a] dark:text-[#f8fafc] border-2 border-slate-300 dark:border-slate-700 hover:border-[#009fe3] dark:hover:border-[#009fe3] transition-all flex items-center justify-center active:scale-95 bg-white dark:bg-transparent shadow-sm"
              >
                Ver nuestros trabajos
              </a>
            </motion.div>
          </div>

          {/* Right Block (5 cols): High-Impact Automotive Showcase Card */}
          <motion.div
            initial={{ opacity: 0, x: 36, scale: 0.96 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            transition={{ duration: 0.8, delay: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-5 relative"
          >
            <div className="relative rounded-[24px] overflow-hidden bg-slate-900 border-2 border-slate-200 dark:border-slate-800 shadow-2xl group">
              <div className="aspect-[4/3] sm:aspect-[16/11] relative">
                <img
                  src="https://images.unsplash.com/photo-1617814076367-b759c7d7e738?auto=format&fit=crop&w=1200&q=80"
                  alt="Taller de pintura y desabolladura automotriz Quality Maule"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent" />

                {/* Floating Workshop Badge */}
                <div className="absolute top-4 left-4 inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-black/60 backdrop-blur-md border border-white/20 text-white text-xs font-bold shadow-lg">
                  <Sparkles className="w-3.5 h-3.5 text-[#009fe3]" />
                  <span>Acabado Espejo Calidad Fábrica</span>
                </div>

                {/* Bottom Overlay Info */}
                <div className="absolute bottom-5 left-5 right-5 text-white">
                  <div className="text-xs font-bold uppercase tracking-widest text-[#009fe3] mb-1">
                    Garantía QM SpA
                  </div>
                  <h3 className="text-lg sm:text-xl font-black">
                    Pintura al Horno & Carrocería Milimétrica
                  </h3>
                  <p className="text-xs text-white/80 mt-1">
                    Calle 9 Norte #1020 / #1040, Talca
                  </p>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Bottom Bar: Process Beats & Desliza Cue */}
      <div className="max-w-[1320px] mx-auto px-4 sm:px-8 w-full relative z-10 pt-8 sm:pt-12 border-t border-slate-200 dark:border-slate-800">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          {/* Process Beats Sequence */}
          <div className="flex items-center gap-2 sm:gap-6 overflow-x-auto no-scrollbar pb-1 sm:pb-0">
            <span className="text-[10px] font-black tracking-widest uppercase text-[#94a3b8] mr-2 hidden md:inline">
              PROCESO:
            </span>
            {processBeats.map((beat) => {
              const isActive = activeBeat === beat.id;
              return (
                <button
                  key={beat.id}
                  onClick={() => setActiveBeat(beat.id)}
                  className={`inline-flex items-center gap-1.5 text-xs font-black tracking-wider uppercase px-3 py-1 rounded-full transition-all whitespace-nowrap ${
                    isActive
                      ? "bg-[#009fe3] text-white shadow-md shadow-[#009fe3]/25"
                      : "text-[#475569] dark:text-[#94a3b8] hover:text-[#0f172a] dark:hover:text-white bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800"
                  }`}
                >
                  <span className="text-[10px] opacity-75">{beat.num}</span>
                  <span>{beat.label}</span>
                </button>
              );
            })}
          </div>

          {/* Scroll cue */}
          <div className="hidden lg:flex items-center gap-3 text-[10px] font-black tracking-[0.2em] text-[#475569] dark:text-[#94a3b8] uppercase">
            <span className="w-[1.5px] h-6 bg-[#cbd5e1] dark:bg-[#1e293b] relative overflow-hidden block">
              <span className="absolute inset-0 bg-[#009fe3] animate-ar-cue" />
            </span>
            <span>DESLIZA</span>
          </div>
        </div>
      </div>
    </section>
  );
}
