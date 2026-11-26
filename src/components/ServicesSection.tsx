"use client";

import { useState } from "react";
import { ArrowRight, Wrench, Shield, Flame, Sparkles } from "lucide-react";

interface ServiceCard {
  id: string;
  num: string;
  title: string;
  desc: string;
  tags: string[];
  image: string;
}

const servicesList: ServiceCard[] = [
  {
    id: "mecanica",
    num: "01",
    title: "Mecánica Automotriz & Mantención",
    desc: "Mantenimiento preventivo por pauta oficial de fabricante, cambios de aceite sintético, kit de distribución, embragues, frenos y tren delantero con repuestos garantizados.",
    tags: ["Mantenimiento por Pauta", "Frenos & Suspensión", "Scanner Computarizado"],
    image: "https://images.unsplash.com/photo-1486006920555-c77dce18193b?auto=format&fit=crop&w=1000&q=80",
  },
  {
    id: "chapa",
    num: "02",
    title: "Desabolladura & Estructura",
    desc: "Reparación de choques, colisiones y abolladuras. Cancha de estiraje computarizada para tracción de chasis y spotter eléctrico para conformación milimétrica.",
    tags: ["Cancha de Estiraje", "Spotter Eléctrico", "Chasis & Carrocería"],
    image: "https://images.unsplash.com/photo-1580273916550-e323be2ae537?auto=format&fit=crop&w=1000&q=80",
  },
  {
    id: "pintura",
    num: "03",
    title: "Pintura al Horno Presurizado",
    desc: "Secado térmico a 60°C en cabina presurizada libre de partículas. Tintometría computarizada OEM oficial para igualar el color exacto de fábrica con barniz de alta durabilidad.",
    tags: ["Horno Presurizado 60°C", "Tintometría OEM", "Garantía de Brillo"],
    image: "https://images.unsplash.com/photo-1625047509168-a7026f36de04?auto=format&fit=crop&w=1000&q=80",
  },
  {
    id: "detailing",
    num: "04",
    title: "Pulido & Detailing Cerámico",
    desc: "Corrección de barniz en varias etapas, eliminación de microrrayas y remolinos, sellado cerámico hidrofóbico 9H de larga protección y restauración de ópticas opacas.",
    tags: ["Corrección de Barniz", "Sellado Cerámico", "Restauración de Ópticas"],
    image: "https://images.unsplash.com/photo-1520340356584-f9917d1eea6f?auto=format&fit=crop&w=1000&q=80",
  },
];

export function ServicesSection() {
  const [openCardId, setOpenCardId] = useState("mecanica");

  return (
    <section id="services" className="pt-24 sm:pt-32 pb-16 bg-white dark:bg-[#090d12] transition-colors">
      <div className="max-w-[1320px] mx-auto px-4 sm:px-8">
        {/* Section Head - Guaranteed high-contrast typography */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12 sm:mb-16">
          <div>
            <span className="text-xs font-black tracking-[0.16em] uppercase text-[#009fe3] block mb-3">
              02 SERVICIOS
            </span>
            <h2 className="text-4xl sm:text-6xl lg:text-[72px] font-black tracking-[-0.035em] text-[#0f172a] dark:text-[#f8fafc] leading-[0.95]">
              Lo que hacemos
            </h2>
          </div>
          <p className="text-sm sm:text-base text-[#334155] dark:text-[#94a3b8] font-semibold max-w-sm leading-relaxed">
            Mecánica integral, carrocería y pintura bajo un mismo techo. Cada trabajo empieza con una valoración técnica en el taller.
          </p>
        </div>

        {/* Horizontal Accordion Container */}
        <div className="flex flex-col md:flex-row gap-4 h-auto md:h-[580px] w-full">
          {servicesList.map((svc) => {
            const isOpen = openCardId === svc.id;

            return (
              <article
                key={svc.id}
                onClick={() => setOpenCardId(svc.id)}
                className={`relative rounded-[24px] overflow-hidden cursor-pointer select-none transition-all duration-700 ease-in-out flex flex-col justify-between p-6 sm:p-8 shadow-md ${
                  isOpen
                    ? "md:flex-[3.5] h-[480px] md:h-full ring-2 ring-[#009fe3] shadow-xl shadow-[#009fe3]/15"
                    : "md:flex-1 h-[120px] md:h-full opacity-90 hover:opacity-100 border border-slate-200 dark:border-[#1e293b]"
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

                {/* Bottom Body Content */}
                <div className="relative z-10">
                  <h3 className="text-2xl sm:text-3xl font-black text-white tracking-tight drop-shadow-md">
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
                            className="text-xs font-bold text-white px-3.5 py-1.5 rounded-full border border-white/50 bg-black/40 backdrop-blur-sm"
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
                        Reservar valoración técnica
                      </a>
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
