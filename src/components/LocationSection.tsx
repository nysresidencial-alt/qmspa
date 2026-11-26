"use client";

import { MapPin, Phone, Mail, Clock, Navigation } from "lucide-react";

export function LocationSection() {
  return (
    <section id="visit" className="pt-28 sm:pt-36 bg-[#0b0b0c]">
      <div className="max-w-[1320px] mx-auto px-4 sm:px-8">
        {/* Section Head */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div>
            <span className="ar-label block mb-3">05 VISÍTANOS</span>
            <h2 className="ar-h2">Encuentra el taller</h2>
          </div>
          <p className="text-sm sm:text-base text-[#8c8c93] max-w-xs leading-relaxed">
            Trae el coche y lo miramos gratis. Aparcamiento para clientes en el taller.
          </p>
        </div>

        {/* Grid (Map + Info) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
          {/* Left: Custom Dark Vector Map (7 cols) */}
          <div className="lg:col-span-7 rounded-[22px] overflow-hidden bg-[#121214] border border-[#2a2a2e] relative min-h-[460px] flex items-center justify-center p-6 group">
            {/* Dark Styled Map Roads and Blocks SVG */}
            <svg
              viewBox="0 0 800 460"
              className="absolute inset-0 w-full h-full object-cover pointer-events-none select-none opacity-90"
            >
              {/* Blocks */}
              <rect x="20" y="20" width="160" height="90" rx="10" fill="#17181a" />
              <rect x="210" y="20" width="220" height="90" rx="10" fill="#17181a" />
              <rect x="460" y="20" width="310" height="90" rx="10" fill="#17181a" />

              <rect x="20" y="140" width="160" height="150" rx="10" fill="#17181a" />
              <rect x="210" y="140" width="220" height="150" rx="10" fill="#191a1d" />
              <rect x="460" y="140" width="310" height="150" rx="10" fill="#17181a" />

              <rect x="20" y="320" width="360" height="120" rx="10" fill="#17181a" />
              <rect x="410" y="320" width="360" height="120" rx="10" fill="#17181a" />

              {/* Streets (Avenidas de Talca) */}
              <line x1="0" y1="125" x2="800" y2="125" stroke="#2a2a2e" strokeWidth="20" />
              <line x1="0" y1="305" x2="800" y2="305" stroke="#2a2a2e" strokeWidth="20" />
              <line x1="195" y1="0" x2="195" y2="460" stroke="#232327" strokeWidth="20" />
              <line x1="445" y1="0" x2="445" y2="460" stroke="#2a2a2e" strokeWidth="26" />

              {/* 9 Norte Road Label */}
              <text x="50" y="129" fill="#5e5e66" fontSize="11" fontWeight="700" letterSpacing="0.1em">
                CALLE 9 NORTE (POLO AUTOMOTRIZ TALCA)
              </text>
              <text x="450" y="220" fill="#5e5e66" fontSize="10" fontWeight="600" letterSpacing="0.08em" transform="rotate(90 450,220)">
                2 ORIENTE
              </text>
            </svg>

            {/* Glowing Workshop Map Pin */}
            <a
              href="https://maps.google.com/?q=9+Norte+1020+Talca"
              target="_blank"
              rel="noopener noreferrer"
              className="relative z-10 flex flex-col items-center group-hover:scale-105 transition-transform"
            >
              <div className="relative flex items-center justify-center">
                <span className="w-12 h-12 rounded-full bg-[#e31b23]/25 animate-ping absolute" />
                <div className="w-10 h-10 rounded-full bg-[#e31b23] text-white flex items-center justify-center shadow-2xl shadow-[#e31b23]/50">
                  <MapPin className="w-5 h-5" />
                </div>
              </div>
              <span className="mt-2.5 px-3.5 py-1.5 rounded-full text-xs font-extrabold text-[#0b0b0c] bg-white group-hover:bg-[#e31b23] group-hover:text-white transition-colors shadow-xl">
                Quality Maule SpA
              </span>
            </a>
          </div>

          {/* Right: Info Panel (5 cols) */}
          <div className="lg:col-span-5 flex flex-col justify-between space-y-8">
            <div className="space-y-6">
              <div>
                <span className="ar-label block mb-1">DIRECCIÓN</span>
                <p className="text-xl font-extrabold text-[#f4f4f5]">
                  Calle 9 Norte #1020 / #1040
                </p>
                <p className="text-sm text-[#8c8c93] mt-0.5">
                  Talca, Región del Maule, Chile (Entre 2 y 3 Oriente)
                </p>
              </div>

              <div>
                <span className="ar-label block mb-1.5">HORARIO</span>
                <div className="grid grid-cols-2 gap-y-1 text-sm">
                  <span className="text-[#8c8c93]">Lunes a viernes</span>
                  <span className="font-bold text-[#f4f4f5] text-right">08:30 – 18:30</span>
                  <span className="text-[#8c8c93]">Sábado</span>
                  <span className="font-bold text-[#f4f4f5] text-right">09:00 – 13:00</span>
                  <span className="text-[#5e5e66]">Domingo</span>
                  <span className="text-[#5e5e66] text-right">Cerrado</span>
                </div>
              </div>

              <div>
                <span className="ar-label block mb-1.5">CONTACTO</span>
                <div className="space-y-1 text-sm font-semibold">
                  <p>
                    <a href="tel:+56958400000" className="text-[#f4f4f5] hover:text-[#e31b23] transition-colors">
                      +56 9 5840 0000
                    </a>
                  </p>
                  <p>
                    <a href="mailto:contacto@qmspa.cl" className="text-[#8c8c93] hover:text-[#f4f4f5] transition-colors">
                      contacto@qmspa.cl
                    </a>
                  </p>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap gap-3 pt-4 border-t border-[#2a2a2e]">
              <a
                href="https://maps.google.com/?q=9+Norte+1020+Talca"
                target="_blank"
                rel="noopener noreferrer"
                className="h-12 px-7 rounded-full font-bold text-xs text-white bg-[#e31b23] hover:bg-[#c4161d] transition-all flex items-center justify-center gap-2 active:scale-95"
              >
                <Navigation className="w-3.5 h-3.5" />
                <span>Cómo llegar</span>
              </a>

              <a
                href="#booking"
                className="h-12 px-7 rounded-full font-semibold text-xs text-[#f4f4f5] border border-[#3a3a40] hover:border-white transition-all flex items-center justify-center active:scale-95"
              >
                Reservar valoración
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
