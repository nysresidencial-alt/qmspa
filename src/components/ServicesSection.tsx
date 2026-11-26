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
    id: "chapa",
    num: "01",
    title: "Chapa y colisiones",
    desc: "Abolladuras, pliegues y daños por accidente, reparados y moldeados a mano con spotter y cancha de estiraje.",
    tags: ["Desabollado", "Reparación de piezas", "Reparación tras accidente"],
    image: "https://images.unsplash.com/photo-1580273916550-e323be2ae537?auto=format&fit=crop&w=1000&q=80",
  },
  {
    id: "pintura",
    num: "02",
    title: "Pintura y acabados",
    desc: "Color igualado en cabina presurizada sin polvo y secado a 60°C, de una sola pieza a la pintura completa.",
    tags: ["Igualado de color OEM", "Arañazos y desconchones", "Pintura completa en horno"],
    image: "https://images.unsplash.com/photo-1625047509168-a7026f36de04?auto=format&fit=crop&w=1000&q=80",
  },
  {
    id: "pulido",
    num: "03",
    title: "Pulido y corrección",
    desc: "Remolinos, velos y pintura apagada pulidos a máquina con compuestos de micro-corte hasta lograr un brillo profundo.",
    tags: ["Eliminar remolinos", "Recuperar brillo espejo", "Sellado cerámico"],
    image: "https://images.unsplash.com/photo-1520340356584-f9917d1eea6f?auto=format&fit=crop&w=1000&q=80",
  },
  {
    id: "llantas",
    num: "04",
    title: "Restauración de llantas",
    desc: "Roces de bordillo, raspaduras y corrosión reparados, con acabado de fábrica, diamantado o personalizado.",
    tags: ["Roces de bordillo", "Corte diamante", "Cambio de color"],
    image: "https://images.unsplash.com/photo-1578632767115-351597cf2477?auto=format&fit=crop&w=1000&q=80",
  },
];

export function ServicesSection() {
  const [openCardId, setOpenCardId] = useState("chapa");

  return (
    <section id="services" className="pt-28 sm:pt-36 bg-[#0b0b0c]">
      <div className="max-w-[1320px] mx-auto px-4 sm:px-8">
        {/* Section Head */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12 sm:mb-16">
          <div>
            <span className="ar-label block mb-3">02 SERVICIOS</span>
            <h2 className="ar-h2">Lo que hacemos</h2>
          </div>
          <p className="text-sm sm:text-base text-[#8c8c93] max-w-xs leading-relaxed">
            Cuatro oficios bajo un mismo techo. Cada trabajo empieza con una valoración en el taller.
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
                className={`relative rounded-[20px] overflow-hidden cursor-pointer select-none transition-all duration-700 ease-in-out flex flex-col justify-between p-6 sm:p-7 ${
                  isOpen
                    ? "md:flex-[3.4] h-[460px] md:h-full ring-1 ring-[#e31b23]/40"
                    : "md:flex-1 h-[112px] md:h-full opacity-85 hover:opacity-100"
                }`}
                style={{
                  backgroundImage: `linear-gradient(to bottom, rgba(11, 11, 12, 0.25) 0%, rgba(11, 11, 12, 0.9) 100%), url('${svc.image}')`,
                  backgroundSize: "cover",
                  backgroundPosition: "center",
                }}
              >
                {/* Top Row: Number & Circular Action Button */}
                <div className="flex items-center justify-between relative z-10 w-full">
                  <span className="text-sm font-extrabold tracking-widest text-[#f4f4f5]/80">
                    {svc.num}
                  </span>
                  <div
                    className={`w-[42px] h-[42px] rounded-full border flex items-center justify-center transition-all duration-300 ${
                      isOpen
                        ? "bg-[#e31b23] border-[#e31b23] text-white rotate-0"
                        : "border-[#8c8c93]/60 text-[#8c8c93] hover:text-white"
                    }`}
                  >
                    <ArrowRight className="w-4 h-4" />
                  </div>
                </div>

                {/* Bottom Body Content */}
                <div className="relative z-10">
                  <h3 className="text-2xl sm:text-3xl font-extrabold text-[#f4f4f5] tracking-tight">
                    {svc.title}
                  </h3>

                  {/* Expanded Detail (Visible when open) */}
                  {isOpen && (
                    <div className="mt-4 pt-4 border-t border-[#f4f4f5]/15 animate-in fade-in slide-in-from-bottom-2 duration-300">
                      <p className="text-sm text-[#f4f4f5]/90 max-w-lg leading-relaxed mb-5">
                        {svc.desc}
                      </p>

                      {/* Pill Tags */}
                      <div className="flex flex-wrap gap-2 mb-6">
                        {svc.tags.map((tag, idx) => (
                          <span
                            key={idx}
                            className="text-xs font-medium text-white px-3 py-1 rounded-full border border-white/50 bg-black/30 backdrop-blur-sm"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>

                      {/* CTA */}
                      <a
                        href="#booking"
                        className="inline-flex items-center justify-center h-10 px-6 rounded-full text-xs font-bold text-[#0b0b0c] bg-[#f4f4f5] hover:bg-white transition-all shadow-md active:scale-95"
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
