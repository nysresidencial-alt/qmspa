"use client";

import { MapPin, Phone, Mail, Clock, Navigation } from "lucide-react";
import { ScrollReveal } from "./MotionPrimitives";

export function LocationSection() {
  return (
    <section id="visit" className="pt-28 sm:pt-36 bg-white dark:bg-[#090d12] transition-colors">
      <div className="max-w-[1320px] mx-auto px-4 sm:px-8">
        {/* Section Head */}
        <ScrollReveal>
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div>
            <span className="text-xs font-black tracking-[0.16em] uppercase text-[#009fe3] block mb-3">
              06 VISÍTANOS
            </span>
            <h2 className="text-4xl sm:text-6xl lg:text-[72px] font-black tracking-[-0.035em] text-[#0f172a] dark:text-[#f8fafc] leading-[0.95]">
              Encuentra el taller
            </h2>
          </div>
          <p className="text-sm sm:text-base text-[#334155] dark:text-[#94a3b8] font-semibold max-w-sm leading-relaxed">
            Trae tu vehículo a nuestro taller central en Talca. Estacionamiento privado para recepción de clientes.
          </p>
        </div>
        </ScrollReveal>

        {/* Grid (Map + Info) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
          {/* Left: Custom Vector Map (7 cols) */}
          <ScrollReveal direction="right" delay={0.1} className="lg:col-span-7 flex">
          <div className="w-full rounded-[24px] overflow-hidden bg-[#f1f5f9] dark:bg-[#121214] border border-[#e2e8f0] dark:border-[#1e293b] relative min-h-[300px] sm:min-h-[440px] flex items-center justify-center p-6 group shadow-sm">
            {/* Styled Map Roads and Blocks SVG */}
            <svg
              viewBox="0 0 800 460"
              className="absolute inset-0 w-full h-full object-cover pointer-events-none select-none opacity-85"
            >
              {/* Blocks */}
              <rect x="20" y="20" width="160" height="90" rx="10" className="fill-white dark:fill-[#17181a]" />
              <rect x="210" y="20" width="220" height="90" rx="10" className="fill-white dark:fill-[#17181a]" />
              <rect x="460" y="20" width="310" height="90" rx="10" className="fill-white dark:fill-[#17181a]" />

              <rect x="20" y="140" width="160" height="150" rx="10" className="fill-white dark:fill-[#17181a]" />
              <rect x="210" y="140" width="220" height="150" rx="10" className="fill-[#e0f2fe]/40 dark:fill-[#191a1d]" />
              <rect x="460" y="140" width="310" height="150" rx="10" className="fill-white dark:fill-[#17181a]" />

              <rect x="20" y="320" width="360" height="120" rx="10" className="fill-white dark:fill-[#17181a]" />
              <rect x="410" y="320" width="360" height="120" rx="10" className="fill-white dark:fill-[#17181a]" />

              {/* Streets (Avenidas de Talca) */}
              <line x1="0" y1="125" x2="800" y2="125" stroke="#cbd5e1" strokeWidth="20" className="dark:stroke-[#2a2a2e]" />
              <line x1="0" y1="305" x2="800" y2="305" stroke="#cbd5e1" strokeWidth="20" className="dark:stroke-[#2a2a2e]" />
              <line x1="195" y1="0" x2="195" y2="460" stroke="#cbd5e1" strokeWidth="20" className="dark:stroke-[#232327]" />
              <line x1="445" y1="0" x2="445" y2="460" stroke="#94a3b8" strokeWidth="26" className="dark:stroke-[#2a2a2e]" />

              {/* 9 Norte Road Label */}
              <text x="50" y="129" fill="#475569" fontSize="11" fontWeight="700" letterSpacing="0.1em">
                CALLE 9 NORTE (POLO AUTOMOTRIZ TALCA)
              </text>
              <text x="450" y="220" fill="#475569" fontSize="10" fontWeight="700" letterSpacing="0.08em" transform="rotate(90 450,220)">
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
                <span className="w-12 h-12 rounded-full bg-[#009fe3]/25 animate-ping absolute" />
                <div className="w-11 h-11 rounded-full bg-[#009fe3] text-white flex items-center justify-center shadow-2xl shadow-[#009fe3]/50">
                  <MapPin className="w-5 h-5" />
                </div>
              </div>
              <span className="mt-2.5 px-4 py-1.5 rounded-full text-xs font-black text-[#2d3139] bg-white group-hover:bg-[#009fe3] group-hover:text-white transition-colors shadow-lg border border-[#e2e8f0]">
                Quality Maule SpA
              </span>
            </a>
          </div>
          </ScrollReveal>

          {/* Right: Info Panel (5 cols) */}
          <ScrollReveal direction="left" delay={0.18} className="lg:col-span-5 flex">
          <div className="w-full flex flex-col justify-between space-y-8 rounded-[24px] bg-[#f8fafc] dark:bg-[#101620] border border-[#e2e8f0] dark:border-[#1e293b] p-7 sm:p-9 shadow-sm">
            <div className="space-y-6">
              <div>
                <span className="ar-label block mb-1 text-[#009fe3]">DIRECCIÓN</span>
                <p className="text-xl font-extrabold text-[#0f172a] dark:text-[#f8fafc]">
                  Calle 9 Nte. 1020 / 1040
                </p>
                <p className="text-sm text-[#475569] dark:text-[#94a3b8] mt-0.5">
                  Talca, Región del Maule, Chile (Entre 2 y 3 Oriente)
                </p>
              </div>

              <div>
                <span className="ar-label block mb-1.5 text-[#009fe3]">HORARIO DE ATENCIÓN</span>
                <div className="grid grid-cols-2 gap-y-1.5 text-sm">
                  <span className="text-[#475569] dark:text-[#94a3b8]">Lunes a viernes</span>
                  <span className="font-bold text-[#0f172a] dark:text-[#f8fafc] text-right">08:30 – 18:00</span>
                  <span className="text-[#475569] dark:text-[#94a3b8]">Sábado</span>
                  <span className="font-bold text-[#0f172a] dark:text-[#f8fafc] text-right">08:30 – 13:00</span>
                  <span className="text-[#94a3b8]">Domingo</span>
                  <span className="text-[#94a3b8] text-right">Cerrado</span>
                </div>
              </div>

              <div>
                <span className="ar-label block mb-1.5 text-[#009fe3]">CONTACTO OFICIAL QM</span>
                <div className="space-y-1.5 text-sm font-semibold">
                  <p>
                    <a
                      href="https://wa.me/56963936698"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[#009fe3] hover:underline flex items-center gap-1.5"
                    >
                      <span>WhatsApp / Tel: +56 9 6393 6698</span>
                    </a>
                  </p>
                  <p>
                    <a href="mailto:contacto@qmspa.cl" className="text-[#475569] dark:text-[#94a3b8] hover:text-[#009fe3] transition-colors">
                      contacto@qmspa.cl
                    </a>
                  </p>
                </div>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row sm:flex-wrap gap-3 pt-4 border-t border-[#e2e8f0] dark:border-[#1e293b]">
              <a
                href="https://maps.google.com/?q=9+Norte+1020+Talca"
                target="_blank"
                rel="noopener noreferrer"
                className="h-12 px-7 rounded-full font-bold text-xs text-white bg-[#009fe3] hover:bg-[#0088c6] transition-all flex items-center justify-center gap-2 shadow-md shadow-[#009fe3]/25 active:scale-95"
              >
                <Navigation className="w-3.5 h-3.5" />
                <span>Cómo llegar</span>
              </a>

              <a
                href="#booking"
                className="h-12 px-7 rounded-full font-bold text-xs text-[#2d3139] dark:text-[#f8fafc] border border-[#cbd5e1] dark:border-[#334155] hover:border-[#009fe3] transition-all flex items-center justify-center active:scale-95 bg-white dark:bg-transparent"
              >
                Reservar hora
              </a>
            </div>
          </div>
          </ScrollReveal>
        </div>
      </div>
    </section>
  );
}
