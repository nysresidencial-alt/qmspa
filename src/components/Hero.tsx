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
      className="relative min-h-[100svh] max-h-[980px] flex items-end overflow-hidden pb-12 sm:pb-16 pt-32"
    >
      {/* Background Dark Workshop Backdrop */}
      <div className="absolute inset-0 z-0">
        <div
          className="w-full h-full bg-cover bg-center"
          style={{
            backgroundImage: `radial-gradient(circle at 65% 40%, rgba(227, 27, 35, 0.12) 0%, rgba(11, 11, 12, 0.85) 60%, #0b0b0c 100%), 
            linear-gradient(to bottom, rgba(11, 11, 12, 0.45) 0%, rgba(11, 11, 12, 0.85) 80%, #0b0b0c 100%),
            url('https://images.unsplash.com/photo-1617814076367-b759c7d7e738?auto=format&fit=crop&w=1920&q=80')`,
          }}
        />
        {/* Vignette & Gradients */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#0b0b0c] via-transparent to-[#0b0b0c]/80" />
      </div>

      <div className="max-w-[1320px] mx-auto px-4 sm:px-8 w-full relative z-10">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-10">
          {/* Left Block: H1 + Sub + CTAs */}
          <div className="max-w-2xl">
            {/* Title with Mask Reveal Animation */}
            <h1 className="text-5xl sm:text-7xl lg:text-[96px] font-extrabold tracking-[-0.045em] text-[#f4f4f5] leading-[0.92] mb-5">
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
                  className="block text-[#f4f4f5]"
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
              className="text-base sm:text-lg text-[#8c8c93] font-normal mb-8 max-w-lg"
            >
              Chapa, pintura al horno, pulido y llantas. Taller de precisión en Talca, calle 9 Norte.
            </motion.p>

            {/* CTAs */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.4 }}
              className="flex flex-wrap items-center gap-3"
            >
              <a
                href="#booking"
                className="h-[54px] px-8 rounded-full font-bold text-sm text-white bg-[#e31b23] hover:bg-[#c4161d] transition-all flex items-center justify-center shadow-lg shadow-[#e31b23]/25 active:scale-95"
              >
                Reservar valoración
              </a>
              <a
                href="#cases"
                className="h-[54px] px-7 rounded-full font-semibold text-sm text-[#f4f4f5] border border-[#f4f4f5] hover:bg-[#f4f4f5] hover:text-[#0b0b0c] transition-all flex items-center justify-center active:scale-95"
              >
                Ver nuestros trabajos
              </a>
            </motion.div>
          </div>

          {/* Right Block: Process Beats & Scroll Cue */}
          <div className="flex flex-col items-start lg:items-end gap-6">
            {/* Beats Sequence */}
            <ol className="flex items-center gap-4 sm:gap-6 border-b border-[#2a2a2e] pb-2 text-[11px] font-semibold tracking-[0.16em] uppercase text-[#8c8c93]">
              {processBeats.map((beat) => {
                const isActive = activeBeat === beat.id;
                return (
                  <li
                    key={beat.id}
                    onClick={() => setActiveBeat(beat.id)}
                    className={`cursor-pointer transition-colors relative pb-2 -mb-2 ${
                      isActive ? "text-[#f4f4f5] border-b-2 border-[#e31b23]" : "hover:text-[#f4f4f5]"
                    }`}
                  >
                    {beat.label}
                  </li>
                );
              })}
            </ol>

            {/* Scroll Cue */}
            <div className="hidden lg:flex items-center gap-3 text-[10px] font-bold tracking-[0.2em] text-[#8c8c93] uppercase">
              <span className="w-[1px] h-7 bg-[#2a2a2e] relative overflow-hidden block">
                <span className="absolute inset-0 bg-[#f4f4f5] animate-ar-cue" />
              </span>
              <span>DESLIZA</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
