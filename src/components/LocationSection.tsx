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
          {/* Left: Interactive Google Maps Embed (7 cols) */}
          <ScrollReveal direction="right" delay={0.1} className="lg:col-span-7 flex">
          <div className="w-full rounded-2xl overflow-hidden bg-[#f1f5f9] dark:bg-[#101620] border border-[#e2e8f0] dark:border-[#1e293b] relative min-h-[340px] sm:min-h-[460px] shadow-sm">
            <iframe
              title="Ubicación Quality Maule SpA - Calle 9 Norte 1040, Talca"
              src="https://maps.google.com/maps?q=9+Norte+1040,+Talca,+Chile&t=&z=16&ie=UTF8&iwloc=&output=embed"
              className="absolute inset-0 w-full h-full border-0 dark:brightness-[0.88] dark:contrast-[1.05]"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              allowFullScreen
            />

            {/* Floating Workshop Pin Badge */}
            <a
              href="https://maps.google.com/?q=9+Norte+1040+Talca"
              target="_blank"
              rel="noopener noreferrer"
              className="absolute bottom-4 left-4 z-10 inline-flex items-center gap-2.5 px-3.5 py-2 rounded-xl bg-white/95 dark:bg-[#101620]/95 backdrop-blur-md border border-[#e2e8f0] dark:border-[#1e293b] shadow-lg hover:border-[#009fe3] transition-all group"
            >
              <span className="relative flex items-center justify-center">
                <span className="w-6 h-6 rounded-full bg-[#009fe3]/25 animate-ping absolute" />
                <span className="w-7 h-7 rounded-lg bg-[#009fe3] text-white flex items-center justify-center shadow-xs">
                  <MapPin className="w-3.5 h-3.5" />
                </span>
              </span>
              <span className="text-left leading-tight">
                <span className="block text-xs font-bold text-[#0f172a] dark:text-[#f8fafc] group-hover:text-[#009fe3] transition-colors">
                  Quality Maule SpA
                </span>
                <span className="block text-[10px] font-medium text-[#64748b] dark:text-[#94a3b8]">
                  9 Norte 1040 · Abrir en Maps
                </span>
              </span>
            </a>
          </div>
          </ScrollReveal>

          {/* Right: Info Panel (5 cols) */}
          <ScrollReveal direction="left" delay={0.18} className="lg:col-span-5 flex">
          <div className="w-full flex flex-col justify-between space-y-8 rounded-2xl bg-[#f8fafc] dark:bg-[#101620] border border-[#e2e8f0] dark:border-[#1e293b] p-7 sm:p-9 shadow-sm">
            <div className="space-y-6">
              <div>
                <span className="ar-label block mb-1 text-[#009fe3]">DIRECCIÓN</span>
                <p className="text-xl font-extrabold text-[#0f172a] dark:text-[#f8fafc]">
                  Calle 9 Nte. 1040
                </p>
                <p className="text-sm text-[#475569] dark:text-[#94a3b8] mt-0.5">
                  Talca, Región del Maule, Chile (Entre 2 y 3 Oriente)
                </p>
              </div>

              <div>
                <span className="ar-label block mb-1.5 text-[#009fe3]">HORARIO DE ATENCIÓN</span>
                <div className="grid grid-cols-2 gap-y-1.5 text-sm">
                  <span className="text-[#475569] dark:text-[#94a3b8]">Lunes a viernes</span>
                  <span className="font-bold text-[#0f172a] dark:text-[#f8fafc] text-right">08:30 – 18:15</span>
                  <span className="text-[#94a3b8]">Sábado</span>
                  <span className="text-[#94a3b8] text-right">Cerrado</span>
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
                  <p>
                    <a
                      href="https://www.instagram.com/qm_mecanicadyp/"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[#475569] dark:text-[#94a3b8] hover:text-[#009fe3] transition-colors"
                    >
                      Instagram: @qm_mecanicadyp
                    </a>
                  </p>
                </div>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row sm:flex-wrap gap-3 pt-4 border-t border-[#e2e8f0] dark:border-[#1e293b]">
              <a
                href="https://maps.google.com/?q=9+Norte+1040+Talca"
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
