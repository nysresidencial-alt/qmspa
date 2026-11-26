"use client";

import { useState } from "react";
import { ArrowRight } from "lucide-react";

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
    desc: "Mantenimiento por pauta oficial, cambios de aceite sintético, kit de distribución, embragues, frenos y tren delantero con repuestos garantizados.",
    tags: ["Mantenimiento por Pauta", "Frenos & Suspensión", "Scanner Computarizado"],
    image: "https://images.unsplash.com/photo-1486006920555-c77dce18193b?auto=format&fit=crop&w=1000&q=80",
  },
  {
    id: "chapa",
    num: "02",
    title: "Desabolladura & Estructura",
    desc: "Reparación de choques y abolladuras. Cancha de estiraje computarizada para tracción de chasis y spotter eléctrico para conformación milimétrica.",
    tags: ["Cancha de Estiraje", "Spotter Eléctrico", "Chasis & Carrocería"],
    image: "https://images.unsplash.com/photo-1580273916550-e323be2ae537?auto=format&fit=crop&w=1000&q=80",
  },
  {
    id: "pintura",
    num: "03",
    title: "Pintura al Horno Presurizado",
    desc: "Secado térmico a 60°C en cabina presurizada libre de partículas. Tintometría computarizada oficial para igualar el color exacto de fábrica.",
    tags: ["Horno Presurizado 60°C", "Tintometría OEM", "Garantía de Brillo"],
    image: "https://images.unsplash.com/photo-1625047509168-a7026f36de04?auto=format&fit=crop&w=1000&q=80",
  },
  {
    id: "detailing",
    num: "04",
    title: "Pulido & Detailing Cerámico",
    desc: "Corrección de barniz en varias etapas, eliminación de microrrayas y remolinos, sellado cerámico hidrofóbico y pulido de ópticas.",
    tags: ["Corrección de Barniz", "Sellado Cerámico", "Restauración de Ópticas"],
    image: "https://images.unsplash.com/photo-1520340356584-f9917d1eea6f?auto=format&fit=crop&w=1000&q=80",
  },
];

export function ServicesSection() {
  const [openCardId, setOpenCardId] = useState("mecanica");

  return (
    <section id="services" className="pt-28 sm:pt-36 bg-white dark:bg-[#090d12] transition-colors">
      <div className="max-w-[1320px] mx-auto px-4 sm:px-8">
        {/* Section Head */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12 sm:mb-16">
          <div>
            <span className="ar-label block mb-3 text-[#009fe3]">02 SERVICIOS</span>
            <h2 className="ar-h2 text-[#0f172a] dark:text-[#f8fafc]">Lo que hacemos</h2>
          </div>
          <p className="text-sm sm:text-base text-[#475569] dark:text-[#94a3b8] max-w-sm leading-relaxed">
            Mecánica integral, carrocería y pintura bajo un mismo techo. Cada trabajo empieza con una valoración técnica en el taller.
          </p>
        </div>

        {/* Horizontal Accordion Container */}
        <div className="flex flex-col md:flex-row gap-3.5 h-auto md:h-[580px] w-full">
          {servicesList.map((svc) => {
            const isOpen = openCardId === svc.id;

            return (
              <article
                key={svc.id}
                onClick={() => setOpenCardId(svc.id)}
                className={`relative rounded-[22px] overflow-hidden cursor-pointer select-none transition-all duration-700 ease-in-out flex flex-col justify-between p-6 sm:p-7 shadow-lg shadow-slate-900/5 ${
                  isOpen
                    ? "md:flex-[3.4] h-[460px] md:h-full ring-2 ring-[#009fe3]"
                    : "md:flex-1 h-[112px] md:h-full opacity-85 hover:opacity-100 border border-[#e2e8f0] dark:border-[#1e293b]"
                }`}
                style={{
                  backgroundImage: `linear-gradient(to bottom, rgba(15, 23, 42, 0.25) 0%, rgba(15, 23, 42, 0.92) 100%), url('${svc.image}')`,
                  backgroundSize: "cover",
                  backgroundPosition: "center",
                }}
              >
                {/* Top Row: Number & Circular Action Button */}
                <div className="flex items-center justify-between relative z-10 w-full">
                  <span className="text-sm font-extrabold tracking-widest text-white/90">
                    {svc.num}
                  </span>
                  <div
                    className={`w-[42px] h-[42px] rounded-full border flex items-center justify-center transition-all duration-300 ${
                      isOpen
                        ? "bg-[#009fe3] border-[#009fe3] text-white rotate-0 shadow-md shadow-[#009fe3]/40"
                        : "border-white/40 text-white hover:border-white"
                    }`}
                  >
                    <ArrowRight className="w-4 h-4" />
                  </div>
                </div>

                {/* Bottom Body Content */}
                <div className="relative z-10">
                  <h3 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
                    {svc.title}
                  </h3>

                  {/* Expanded Detail (Visible when open) */}
                  {isOpen && (
                    <div className="mt-4 pt-4 border-t border-white/20 animate-in fade-in slide-in-from-bottom-2 duration-300">
                      <p className="text-sm text-white/90 max-w-lg leading-relaxed mb-5">
                        {svc.desc}
                      </p>

                      {/* Pill Tags */}
                      <div className="flex flex-wrap gap-2 mb-6">
                        {svc.tags.map((tag, idx) => (
                          <span
                            key={idx}
                            className="text-xs font-semibold text-white px-3 py-1 rounded-full border border-white/50 bg-black/40 backdrop-blur-sm"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>

                      {/* CTA */}
                      <a
                        href="#booking"
                        className="inline-flex items-center justify-center h-10 px-6 rounded-full text-xs font-bold text-white bg-[#009fe3] hover:bg-[#0088c6] transition-all shadow-md active:scale-95"
                      >
                        Reservar valoración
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
