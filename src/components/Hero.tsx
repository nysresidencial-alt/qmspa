"use client";

import { motion } from "framer-motion";
import {
  Calendar,
  Sparkles,
  ArrowRight,
  ShieldCheck,
  Flame,
  CheckCircle2,
  Clock,
  CarFront,
} from "lucide-react";

export function Hero() {
  return (
    <section className="relative min-h-[92vh] flex items-center justify-center pt-28 pb-16 overflow-hidden bg-grid-pattern">
      {/* Background Lighting Gradients */}
      <div className="absolute inset-0 radial-glow pointer-events-none" />
      <div className="absolute top-1/4 -right-40 w-96 h-96 bg-blue-600/15 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-10 -left-40 w-96 h-96 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 w-full">
        <div className="flex flex-col items-center text-center max-w-4xl mx-auto">
          {/* Badge */}
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-500/10 border border-blue-500/30 text-blue-400 text-xs font-semibold uppercase tracking-wider mb-6 shadow-sm"
          >
            <Sparkles className="h-3.5 w-3.5 text-blue-400" />
            <span>Tecnología Automotriz de Precisión · Talca 9 Norte</span>
          </motion.div>

          {/* Main Title */}
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="text-4xl sm:text-6xl lg:text-7xl font-extrabold tracking-tight text-white leading-[1.1] mb-6"
          >
            Restauración de fábrica,{" "}
            <span className="bg-gradient-to-r from-blue-400 via-blue-500 to-amber-400 bg-clip-text text-transparent">
              sin concesiones.
            </span>
          </motion.h1>

          {/* Subtitle */}
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="text-base sm:text-xl text-zinc-300 max-w-2xl mb-10 font-normal leading-relaxed"
          >
            Especialistas en <strong>desabolladura y pintura al horno</strong>, mecánica integral
            y mantención por pauta. Cancha de estiraje, tintometría exacta y los mejores
            estándares en la Región del Maule.
          </motion.p>

          {/* CTA Buttons */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="flex flex-col sm:flex-row items-center gap-4 w-full sm:w-auto mb-14"
          >
            <a
              href="#reservas"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-7 py-3.5 rounded-xl font-bold text-sm text-white bg-blue-600 hover:bg-blue-500 shadow-xl shadow-blue-600/30 hover:shadow-blue-600/50 transition-all scale-100 hover:scale-[1.02] active:scale-[0.98]"
            >
              <Calendar className="h-4 w-4" />
              <span>Ver Calendario y Agendar</span>
              <ArrowRight className="h-4 w-4" />
            </a>

            <a
              href="#reparaciones"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl font-semibold text-sm text-zinc-200 bg-white/5 hover:bg-white/10 border border-white/10 hover:border-white/20 transition-all"
            >
              <CarFront className="h-4 w-4 text-blue-400" />
              <span>Ver Reparaciones Recientes</span>
            </a>
          </motion.div>

          {/* Key Differentiators Badges */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.4 }}
            className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4 w-full pt-4 border-t border-white/10"
          >
            <div className="flex items-center gap-3 p-3 rounded-xl bg-white/[0.02] border border-white/5">
              <div className="p-2 rounded-lg bg-blue-500/10 text-blue-400">
                <Flame className="h-4 w-4" />
              </div>
              <div className="text-left">
                <p className="text-xs font-bold text-white">Horno Presurizado</p>
                <p className="text-[11px] text-zinc-400">Secado térmico 60°C</p>
              </div>
            </div>

            <div className="flex items-center gap-3 p-3 rounded-xl bg-white/[0.02] border border-white/5">
              <div className="p-2 rounded-lg bg-emerald-500/10 text-emerald-400">
                <ShieldCheck className="h-4 w-4" />
              </div>
              <div className="text-left">
                <p className="text-xs font-bold text-white">Cancha de Estiraje</p>
                <p className="text-[11px] text-zinc-400">Chasis y escuadra milimétrica</p>
              </div>
            </div>

            <div className="flex items-center gap-3 p-3 rounded-xl bg-white/[0.02] border border-white/5">
              <div className="p-2 rounded-lg bg-amber-500/10 text-amber-400">
                <CheckCircle2 className="h-4 w-4" />
              </div>
              <div className="text-left">
                <p className="text-xs font-bold text-white">Color Original</p>
                <p className="text-[11px] text-zinc-400">Tintometría computarizada</p>
              </div>
            </div>

            <div className="flex items-center gap-3 p-3 rounded-xl bg-white/[0.02] border border-white/5">
              <div className="p-2 rounded-lg bg-purple-500/10 text-purple-400">
                <Clock className="h-4 w-4" />
              </div>
              <div className="text-left">
                <p className="text-xs font-bold text-white">Cumplimiento Puntual</p>
                <p className="text-[11px] text-zinc-400">Tiempos pactados por escrito</p>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
