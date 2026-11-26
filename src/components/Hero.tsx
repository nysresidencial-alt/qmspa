"use client";

import { useState } from "react";
import { motion } from "framer-motion";

const processBeats = [
  { id: "danado", label: "DAÑADO" },
  { id: "chapa", label: "CHAPA" },
  { id: "pintura", label: "PINTURA" },
  { id: "pulido", label: "PULIDO" },
  { id: "terminado", label: "TERMINADO" },
];

export function Hero() {
  const [activeBeat, setActiveBeat] = useState("terminado");

  return (
    <section
      id="top"
      className="relative min-h-[96svh] max-h-[960px] flex items-end overflow-hidden pb-12 sm:pb-16 pt-32 bg-white dark:bg-[#090d12] transition-colors"
    >
      {/* Background Clean Workshop Backdrop with Celeste Radial Aura */}
      <div className="absolute inset-0 z-0">
        <div
          className="w-full h-full bg-cover bg-center transition-opacity"
          style={{
            backgroundImage: `radial-gradient(circle at 70% 35%, rgba(0, 159, 227, 0.12) 0%, rgba(255, 255, 255, 0.88) 55%, #ffffff 100%), 
            linear-gradient(to bottom, rgba(255, 255, 255, 0.4) 0%, rgba(255, 255, 255, 0.95) 85%, #ffffff 100%),
            url('https://images.unsplash.com/photo-1617814076367-b759c7d7e738?auto=format&fit=crop&w=1920&q=80')`,
          }}
        />
        {/* Dark Mode Overlay */}
        <div
          className="absolute inset-0 hidden dark:block bg-cover bg-center"
          style={{
            backgroundImage: `radial-gradient(circle at 70% 35%, rgba(0, 168, 243, 0.15) 0%, rgba(9, 13, 18, 0.88) 60%, #090d12 100%), 
            linear-gradient(to bottom, rgba(9, 13, 18, 0.4) 0%, rgba(9, 13, 18, 0.95) 85%, #090d12 100%),
            url('https://images.unsplash.com/photo-1617814076367-b759c7d7e738?auto=format&fit=crop&w=1920&q=80')`,
          }}
        />
      </div>

      <div className="max-w-[1320px] mx-auto px-4 sm:px-8 w-full relative z-10">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-10">
          {/* Left Block: H1 + Sub + CTAs */}
          <div className="max-w-2xl">
            {/* Title with Mask Reveal Animation */}
            <h1 className="text-5xl sm:text-7xl lg:text-[94px] font-black tracking-[-0.045em] text-[#0f172a] dark:text-[#f8fafc] leading-[0.92] mb-5">
              <span className="block overflow-hidden">
                <motion.span
                  initial={{ y: "110%" }}
                  animate={{ y: 0 }}
                  transition={{ duration: 0.9, ease: [0.2, 0.8, 0.2, 1] }}
                  className="block"
                >
                  Devolvemos
                </motion.span>
              </span>
              <span className="block overflow-hidden">
                <motion.span
                  initial={{ y: "110%" }}
                  animate={{ y: 0 }}
                  transition={{ duration: 0.9, delay: 0.12, ease: [0.2, 0.8, 0.2, 1] }}
                  className="block text-[#009fe3]"
                >
                  la vida al coche
                </motion.span>
              </span>
            </h1>

            {/* Subtitle */}
            <motion.p
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.3 }}
              className="text-base sm:text-lg text-[#475569] dark:text-[#94a3b8] font-normal mb-8 max-w-lg leading-relaxed"
            >
              Mecánica integral, desabolladura y pintura al horno presurizado en Talca. Taller de precisión certificado en calle 9 Norte.
            </motion.p>

            {/* CTAs */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.4 }}
              className="flex flex-wrap items-center gap-3.5"
            >
              <a
                href="#booking"
                className="h-[52px] px-8 rounded-full font-bold text-sm text-white bg-[#009fe3] hover:bg-[#0088c6] transition-all flex items-center justify-center shadow-lg shadow-[#009fe3]/25 active:scale-95"
              >
                Reservar valoración
              </a>
              <a
                href="#cases"
                className="h-[52px] px-7 rounded-full font-bold text-sm text-[#2d3139] dark:text-[#f8fafc] border-2 border-[#2d3139]/20 dark:border-white/20 hover:border-[#2d3139] dark:hover:border-white transition-all flex items-center justify-center active:scale-95 bg-white/40 dark:bg-transparent backdrop-blur-sm"
              >
                Ver nuestros trabajos
              </a>
            </motion.div>
          </div>

          {/* Right Block: Process Beats & Scroll Cue */}
          <div className="flex flex-col items-start lg:items-end gap-6">
            {/* Beats Sequence */}
            <ol className="flex items-center gap-4 sm:gap-6 border-b border-[#e2e8f0] dark:border-[#1e293b] pb-2 text-[11px] font-bold tracking-[0.16em] uppercase text-[#64748b] dark:text-[#94a3b8]">
              {processBeats.map((beat) => {
                const isActive = activeBeat === beat.id;
                return (
                  <li
                    key={beat.id}
                    onClick={() => setActiveBeat(beat.id)}
                    className={`cursor-pointer transition-colors relative pb-2 -mb-2 ${
                      isActive
                        ? "text-[#009fe3] dark:text-[#00a8f3] border-b-2 border-[#009fe3]"
                        : "hover:text-[#0f172a] dark:hover:text-white"
                    }`}
                  >
                    {beat.label}
                  </li>
                );
              })}
            </ol>

            {/* Scroll Cue */}
            <div className="hidden lg:flex items-center gap-3 text-[10px] font-bold tracking-[0.2em] text-[#64748b] dark:text-[#94a3b8] uppercase">
              <span className="w-[1px] h-7 bg-[#cbd5e1] dark:bg-[#1e293b] relative overflow-hidden block">
                <span className="absolute inset-0 bg-[#009fe3] animate-ar-cue" />
              </span>
              <span>DESLIZA</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
