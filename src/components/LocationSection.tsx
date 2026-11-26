"use client";

import { MapPin, Phone, Mail, Clock, Navigation, ShieldCheck } from "lucide-react";

export function LocationSection() {
  return (
    <section id="ubicacion" className="py-24 relative bg-[#06080b] border-t border-white/5">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          {/* Info Column (6 cols) */}
          <div className="lg:col-span-6 space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-400 text-xs font-semibold uppercase tracking-wider">
              <MapPin className="h-3.5 w-3.5" />
              <span>Instalaciones en Talca</span>
            </div>

            <h2 className="text-3xl sm:text-4xl font-black tracking-tight text-white">
              VISÍTANOS EN CALLE 9 NORTE
            </h2>

            <p className="text-zinc-400 text-sm sm:text-base leading-relaxed">
              Estamos ubicados en el principal polo automotriz de Talca. Nuestras instalaciones
              cuentan con boxes de recepción protegidos, cabina de secado presurizada, cancha de
              estiraje de chasis y estacionamiento para clientes.
            </p>

            <div className="space-y-4 pt-2">
              <div className="flex items-start gap-3.5 p-3.5 rounded-xl bg-white/[0.02] border border-white/5">
                <div className="p-2 rounded-lg bg-blue-500/10 text-blue-400 shrink-0 mt-0.5">
                  <MapPin className="h-4 w-4" />
                </div>
                <div>
                  <p className="text-xs font-bold text-white uppercase tracking-wider">Dirección</p>
                  <p className="text-sm text-zinc-300 mt-0.5">
                    Calle 9 Norte #1020 / #1040, Talca, Región del Maule, Chile
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3.5 p-3.5 rounded-xl bg-white/[0.02] border border-white/5">
                <div className="p-2 rounded-lg bg-emerald-500/10 text-emerald-400 shrink-0 mt-0.5">
                  <Clock className="h-4 w-4" />
                </div>
                <div>
                  <p className="text-xs font-bold text-white uppercase tracking-wider">
                    Horario de Atención
                  </p>
                  <p className="text-sm text-zinc-300 mt-0.5">
                    Lunes a Viernes: 08:30 a 18:30 hrs (Horario continuado)
                  </p>
                  <p className="text-xs text-zinc-400">Sábados: 09:00 a 13:00 hrs</p>
                </div>
              </div>

              <div className="flex items-start gap-3.5 p-3.5 rounded-xl bg-white/[0.02] border border-white/5">
                <div className="p-2 rounded-lg bg-amber-500/10 text-amber-400 shrink-0 mt-0.5">
                  <Phone className="h-4 w-4" />
                </div>
                <div>
                  <p className="text-xs font-bold text-white uppercase tracking-wider">
                    Contacto Directo
                  </p>
                  <p className="text-sm text-zinc-300 mt-0.5">
                    Mesa central / WhatsApp: +56 9 5840 0000 · contacto@qmspa.cl
                  </p>
                </div>
              </div>
            </div>

            <div className="pt-2 flex flex-wrap gap-3">
              <a
                href="https://maps.google.com/?q=9+Norte+1020+Talca"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl font-bold text-xs text-white bg-blue-600 hover:bg-blue-500 shadow-lg shadow-blue-600/30 transition-all"
              >
                <Navigation className="h-4 w-4" />
                <span>Cómo Llegar con Google Maps</span>
              </a>

              <a
                href="https://waze.com/ul?q=9+Norte+1020+Talca"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl font-semibold text-xs text-zinc-200 bg-white/5 hover:bg-white/10 border border-white/10 transition-all"
              >
                <span>Abrir en Waze</span>
              </a>
            </div>
          </div>

          {/* Map Visual Card (6 cols) */}
          <div className="lg:col-span-6">
            <div className="rounded-3xl bg-[#0e131b] border border-white/10 p-6 shadow-2xl relative overflow-hidden">
              <div className="h-72 w-full rounded-2xl bg-zinc-900 border border-white/5 flex flex-col items-center justify-center p-6 text-center relative overflow-hidden">
                {/* Visual map graphics */}
                <div className="absolute inset-0 bg-grid-pattern opacity-30" />
                <div className="absolute -top-12 -right-12 w-48 h-48 bg-blue-600/20 rounded-full blur-2xl" />

                <div className="relative z-10 flex flex-col items-center">
                  <div className="w-14 h-14 rounded-2xl bg-blue-600 text-white flex items-center justify-center shadow-xl shadow-blue-600/40 animate-pulse">
                    <MapPin className="h-7 w-7" />
                  </div>
                  <h4 className="text-lg font-black text-white mt-4">QUALITY MAULE SpA</h4>
                  <p className="text-xs text-zinc-400 mt-1 max-w-xs">
                    Calle 9 Norte #1020 / #1040, Talca (Entre 2 y 3 Oriente)
                  </p>
                  <span className="mt-3 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-[11px] font-bold">
                    <span className="w-2 h-2 rounded-full bg-emerald-400" /> Taller Abierto Hoy
                  </span>
                </div>
              </div>

              <div className="mt-5 grid grid-cols-2 gap-3 text-xs">
                <div className="p-3 rounded-xl bg-white/[0.02] border border-white/5">
                  <p className="font-bold text-white">Convenio Empresas & Flotas</p>
                  <p className="text-zinc-400 text-[11px] mt-0.5">
                    Facturación 30 días y prioridad de ingreso
                  </p>
                </div>
                <div className="p-3 rounded-xl bg-white/[0.02] border border-white/5">
                  <p className="font-bold text-white">Todas las Marcas</p>
                  <p className="text-zinc-400 text-[11px] mt-0.5">
                    Asiáticos, americanos y europeos
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
