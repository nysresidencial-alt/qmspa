"use client";

import { useState, useEffect, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowRight, Wrench, Flame } from "lucide-react";
import { ScrollReveal } from "./MotionPrimitives";
import {
  DEFAULT_MECANICA_CARDS,
  DEFAULT_CARROCERIA_CARDS,
  type ShowcaseDivision,
} from "@/lib/showcaseDefaults";
import { getShowcaseCardImages } from "@/app/actions/showcase";

export function ServicesSection() {
  const [activeDivision, setActiveDivision] = useState<ShowcaseDivision>("mecanica");
  const [openCardId, setOpenCardId] = useState<string>("mantencion-pauta");
  const [customImages, setCustomImages] = useState<Record<string, string>>({});

  useEffect(() => {
    let active = true;
    getShowcaseCardImages().then((res) => {
      if (active && res.success) {
        setCustomImages(res.data);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  const currentList = useMemo(() => {
    const base =
      activeDivision === "mecanica" ? DEFAULT_MECANICA_CARDS : DEFAULT_CARROCERIA_CARDS;
    return base.map((card) => ({
      ...card,
      image: customImages[card.id] || card.image,
    }));
  }, [activeDivision, customImages]);

  const handleDivisionChange = (div: ShowcaseDivision) => {
    setActiveDivision(div);
    setOpenCardId(div === "mecanica" ? "mantencion-pauta" : "desabolladura-chasis");
  };

  return (
    <section id="services" className="pt-24 sm:pt-32 pb-20 bg-white dark:bg-[#090d12] transition-colors">
      <div className="max-w-[1320px] mx-auto px-4 sm:px-8">
        {/* Section Head */}
        <ScrollReveal>
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
            <div>
              <span className="text-xs font-black tracking-[0.18em] uppercase text-[#009fe3] block mb-3">
                02 SERVICIOS ESPECIALIZADOS
              </span>
              <h2 className="text-4xl sm:text-6xl lg:text-[72px] font-black tracking-[-0.035em] text-[#0f172a] dark:text-[#f8fafc] leading-[0.95]">
                Lo que hacemos
              </h2>
            </div>
            <p className="text-sm sm:text-base text-[#334155] dark:text-[#94a3b8] font-semibold max-w-md leading-relaxed">
              Dos divisiones técnicas bajo el mismo estándar de precisión en Talca. Selecciona la especialidad que tu vehículo necesita:
            </p>
          </div>
        </ScrollReveal>

        {/* Master Division Selector (Dual-Pillar Segmented Control) */}
        <ScrollReveal delay={0.1}>
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-start gap-3 mb-8 sm:mb-10">
            <div className="grid grid-cols-1 sm:inline-flex p-1.5 rounded-2xl bg-slate-100 dark:bg-[#161e2c] border border-slate-200 dark:border-slate-800 shadow-inner w-full sm:w-auto gap-1 sm:gap-0">
              {/* Tab 1: Mecánica */}
              <button
                onClick={() => handleDivisionChange("mecanica")}
                className={`relative px-4 sm:px-7 py-3 rounded-xl text-xs sm:text-sm font-black tracking-wide uppercase transition-all flex items-center justify-center gap-2 ${
                  activeDivision === "mecanica"
                    ? "text-white shadow-lg"
                    : "text-[#475569] dark:text-[#94a3b8] hover:text-[#0f172a] dark:hover:text-white"
                }`}
              >
                {activeDivision === "mecanica" && (
                  <motion.div
                    layoutId="activeDivisionIndicator"
                    className="absolute inset-0 bg-[#009fe3] rounded-xl shadow-md shadow-[#009fe3]/30"
                    transition={{ type: "spring", stiffness: 400, damping: 30 }}
                  />
                )}
                <Wrench className="w-4 h-4 relative z-10 shrink-0" />
                <span className="relative z-10">Mecánica & Mantenimiento</span>
              </button>

              {/* Tab 2: Desabolladura & Pintura */}
              <button
                onClick={() => handleDivisionChange("carroceria")}
                className={`relative px-4 sm:px-7 py-3 rounded-xl text-xs sm:text-sm font-black tracking-wide uppercase transition-all flex items-center justify-center gap-2 ${
                  activeDivision === "carroceria"
                    ? "text-white shadow-lg"
                    : "text-[#475569] dark:text-[#94a3b8] hover:text-[#0f172a] dark:hover:text-white"
                }`}
              >
                {activeDivision === "carroceria" && (
                  <motion.div
                    layoutId="activeDivisionIndicator"
                    className="absolute inset-0 bg-[#009fe3] rounded-xl shadow-md shadow-[#009fe3]/30"
                    transition={{ type: "spring", stiffness: 400, damping: 30 }}
                  />
                )}
                <Flame className="w-4 h-4 relative z-10 shrink-0" />
                <span className="relative z-10">Desabolladura & Pintura al Horno</span>
              </button>
            </div>

            {/* Division Micro-Badge Indicator */}
            <div className="hidden lg:flex items-center gap-2 text-xs font-bold text-[#475569] dark:text-[#94a3b8] px-3.5 py-2 rounded-xl bg-white dark:bg-[#101620] border border-slate-200 dark:border-slate-800">
              <span className="w-2 h-2 rounded-full bg-[#009fe3]" />
              <span>
                {activeDivision === "mecanica"
                  ? "4 boxes equipados con elevadores y scanner computarizado"
                  : "Cabina térmica a 60°C y cancha de estiraje computarizada"}
              </span>
            </div>
          </div>
        </ScrollReveal>

        {/* Fluid Horizontal Accordion Container */}
        <ScrollReveal delay={0.18} scale={0.98}>
          <AnimatePresence mode="wait">
            <motion.div
              key={activeDivision}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -14 }}
              transition={{ duration: 0.35, ease: "easeInOut" }}
              className="flex flex-col md:flex-row gap-4 h-auto md:h-[590px] w-full"
            >
              {currentList.map((svc) => {
                const isOpen = openCardId === svc.id;

                return (
                  <article
                    key={svc.id}
                    onClick={() => setOpenCardId(svc.id)}
                    className={`relative rounded-[22px] sm:rounded-[24px] overflow-hidden cursor-pointer select-none transition-all duration-700 ease-in-out flex flex-col justify-between p-5 sm:p-8 shadow-md ${
                      isOpen
                        ? "md:flex-[3.5] min-h-[420px] h-auto md:h-full ring-2 ring-[#009fe3] shadow-xl shadow-[#009fe3]/20"
                        : "md:flex-1 min-h-[104px] md:h-full opacity-90 hover:opacity-100 border border-slate-200 dark:border-[#1e293b]"
                    }`}
                    style={{
                      backgroundImage: `linear-gradient(to bottom, rgba(15, 23, 42, 0.35) 0%, rgba(15, 23, 42, 0.94) 100%), url('${svc.image}')`,
                      backgroundSize: "cover",
                      backgroundPosition: "center",
                    }}
                  >
                    {/* Top Row: Number & Circular Action Button */}
                    <div className="flex items-center justify-between relative z-10 w-full">
                      <span className="text-sm font-black tracking-widest text-white drop-shadow-md">
                        {svc.num}
                      </span>

                      <div className="flex items-center gap-2">
                        {isOpen && (
                          <span className="hidden sm:inline-block text-[11px] font-black uppercase tracking-wider text-[#38bdf8] px-3 py-1 rounded-full bg-black/40 border border-white/20 backdrop-blur-sm animate-in fade-in duration-300">
                            {svc.highlight}
                          </span>
                        )}
                        <div
                          className={`w-[44px] h-[44px] rounded-full border flex items-center justify-center transition-all duration-300 ${
                            isOpen
                              ? "bg-[#009fe3] border-[#009fe3] text-white rotate-0 shadow-lg shadow-[#009fe3]/50 scale-105"
                              : "bg-black/40 border-white/40 text-white hover:border-white"
                          }`}
                        >
                          <ArrowRight className="w-4 h-4" />
                        </div>
                      </div>
                    </div>

                    {/* Bottom Body Content */}
                    <div className="relative z-10 mt-6 md:mt-0">
                      <h3 className="text-xl sm:text-3xl font-black text-white tracking-tight drop-shadow-md">
                        {svc.title}
                      </h3>

                      {/* Expanded Detail (Visible when open) */}
                      {isOpen && (
                        <div className="mt-4 pt-4 border-t border-white/20 animate-in fade-in slide-in-from-bottom-2 duration-300">
                          <p className="text-sm sm:text-base text-white/95 max-w-xl leading-relaxed mb-6 drop-shadow">
                            {svc.desc}
                          </p>

                          {/* Pill Tags */}
                          <div className="flex flex-wrap gap-2 mb-6">
                            {svc.tags.map((tag, idx) => (
                              <span
                                key={idx}
                                className="text-xs font-bold text-white px-3.5 py-1.5 rounded-full border border-white/40 bg-black/40 backdrop-blur-sm shadow-sm"
                              >
                                {tag}
                              </span>
                            ))}
                          </div>

                          {/* CTA */}
                          <a
                            href="#booking"
                            className="inline-flex items-center justify-center h-11 px-7 rounded-full text-xs font-bold text-white bg-[#009fe3] hover:bg-[#0088c6] transition-all shadow-lg shadow-[#009fe3]/40 active:scale-95"
                          >
                            Agendar en Box de {activeDivision === "mecanica" ? "Mecánica" : "Pintura"}
                          </a>
                        </div>
                      )}
                    </div>
                  </article>
                );
              })}
            </motion.div>
          </AnimatePresence>
        </ScrollReveal>
      </div>
    </section>
  );
}
