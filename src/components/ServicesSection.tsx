"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Paintbrush,
  Hammer,
  Wrench,
  Gauge,
  Sparkles,
  ShieldAlert,
  Disc,
  Layers,
  ArrowUpRight,
  CheckCircle,
} from "lucide-react";

interface ServiceItem {
  id: string;
  category: "carroceria" | "mecanica" | "detailing";
  categoryLabel: string;
  title: string;
  subtitle: string;
  description: string;
  icon: typeof Paintbrush;
  specs: string[];
  highlight: string;
}

const servicesData: ServiceItem[] = [
  {
    id: "horno-pintura",
    category: "carroceria",
    categoryLabel: "Carrocería & Pintura",
    title: "Pintura al Horno Presurizado",
    subtitle: "Acabado de fábrica sin motas ni impurezas",
    description:
      "Aplicación en cabina presurizada con filtración de aire y ciclo térmico a 60°C. Utilizamos tintometría computarizada para igualar al 100% el tono original de tu vehículo.",
    icon: Paintbrush,
    specs: ["Cabina presurizada", "Secado térmico 60°C", "Catálogo oficial OEM"],
    highlight: "Garantía de color y brillo",
  },
  {
    id: "desabolladura-estiraje",
    category: "carroceria",
    categoryLabel: "Carrocería & Pintura",
    title: "Desabolladura & Cancha de Estiraje",
    subtitle: "Recuperación estructural y estética milimétrica",
    description:
      "Reparación de golpes menores y deformaciones severas. Cancha de estiraje computarizada para alineación de puntas de chasis y spotter eléctrico para paneles de difícil acceso.",
    icon: Hammer,
    specs: ["Cancha de tracción", "Spotter multifunción", "Sin debilitar lámina"],
    highlight: "Recuperación de cotas de chasis",
  },
  {
    id: "mantencion-pauta",
    category: "mecanica",
    categoryLabel: "Mecánica & Mantención",
    title: "Mantenimiento por Pauta Oficial",
    subtitle: "Conservación de garantía y vida útil del motor",
    description:
      "Cambios de aceite sintético con especificaciones de fabricante, sustitución de filtros (aceite, aire, habitáculo, combustible), bujías y chequeo de más de 40 puntos de seguridad.",
    icon: Wrench,
    specs: ["Aceites 100% sintéticos", "Filtros OEM", "Checklist digital 40 puntos"],
    highlight: "Historial y pauta por kilometraje",
  },
  {
    id: "frenos-suspension",
    category: "mecanica",
    categoryLabel: "Mecánica & Mantención",
    title: "Sistema de Frenos & Tren Delantero",
    subtitle: "Seguridad activa y respuesta inmediata",
    description:
      "Diagnóstico y rectificación o cambio de discos y pastillas, líquido de frenos por vacío, amortiguadores, bandejas, terminales de dirección y bujes.",
    icon: Disc,
    specs: ["Líquido DOT 4/5.1 por vacío", "Pastillas cerámicas/semi-metálicas", "Inspección de tren motriz"],
    highlight: "Prueba de frenado y confort",
  },
  {
    id: "pulido-detailing",
    category: "detailing",
    categoryLabel: "Detailing & Acabados",
    title: "Corrección de Pintura & Sellado Cerámico",
    subtitle: "Eliminación de microrrayas y protección hidrofóbica",
    description:
      "Pulido en 2 o 3 etapas con pulimentos de corte fino y acabado espejo. Aplicación de selladores cerámicos de 1 a 3 años de durabilidad que protegen contra rayos UV y suciedad.",
    icon: Sparkles,
    specs: ["Pulido rotativo & orbital", "Sellador 9H hidrofóbico", "Restauración de ópticas"],
    highlight: "Efecto espejo y protección UV",
  },
  {
    id: "diagnostico-escaner",
    category: "mecanica",
    categoryLabel: "Mecánica & Mantención",
    title: "Diagnóstico Electrónico Computarizado",
    subtitle: "Detección precisa de códigos de falla y sensores",
    description:
      "Escáner multimarca con lectura de datos en tiempo real, calibración de sensores de carrocería, regeneración de filtros DPF y reinicio de intervalos de mantención.",
    icon: Gauge,
    specs: ["Escáner profesional OBD2", "Lectura en tiempo real", "Reset de sensores"],
    highlight: "Informe impreso y digital",
  },
];

type CategoryFilter = "todos" | "carroceria" | "mecanica" | "detailing";

export function ServicesSection() {
  const [activeFilter, setActiveFilter] = useState<CategoryFilter>("todos");

  const filteredServices =
    activeFilter === "todos"
      ? servicesData
      : servicesData.filter((s) => s.category === activeFilter);

  return (
    <section id="servicios" className="py-24 relative bg-[#090b0e] border-t border-white/5">
      {/* Background ambient glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[350px] bg-blue-600/5 blur-[120px] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-12">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-400 text-xs font-semibold uppercase tracking-wider mb-3">
              <Layers className="h-3.5 w-3.5" />
              <span>Nuestras Especialidades</span>
            </div>
            <h2 className="text-3xl sm:text-5xl font-black tracking-tight text-white">
              LO QUE HACEMOS
            </h2>
            <p className="mt-3 text-zinc-400 max-w-xl text-sm sm:text-base">
              Procesos estandarizados con maquinaria de nivel industrial para garantizar que cada
              vehículo salga con los mismos parámetros de fábrica.
            </p>
          </div>

          {/* Filter Pills */}
          <div className="mt-6 md:mt-0 flex flex-wrap gap-2 p-1.5 rounded-xl bg-white/[0.03] border border-white/10">
            {[
              { id: "todos", label: "Todos los Servicios" },
              { id: "carroceria", label: "Carrocería & Pintura" },
              { id: "mecanica", label: "Mecánica & Mantención" },
              { id: "detailing", label: "Detailing & Pulido" },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveFilter(tab.id as CategoryFilter)}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                  activeFilter === tab.id
                    ? "bg-blue-600 text-white shadow-md shadow-blue-600/30"
                    : "text-zinc-400 hover:text-white hover:bg-white/5"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Services Bento Grid */}
        <motion.div layout className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <AnimatePresence>
            {filteredServices.map((service, index) => {
              const Icon = service.icon;
              return (
                <motion.div
                  layout
                  key={service.id}
                  initial={{ opacity: 0, scale: 0.94, y: 20 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.94, y: 20 }}
                  transition={{ duration: 0.4, delay: index * 0.06 }}
                  className="group relative rounded-2xl bg-gradient-to-b from-[#131923] to-[#0c1017] p-6 border border-white/10 hover:border-blue-500/50 transition-all duration-300 hover:shadow-2xl hover:shadow-blue-600/10 flex flex-col justify-between"
                >
                  {/* Subtle hover gradient illumination */}
                  <div className="absolute inset-0 rounded-2xl bg-gradient-to-b from-blue-500/[0.05] to-transparent opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />

                  <div>
                    {/* Top Row: Category badge & Icon */}
                    <div className="flex items-center justify-between mb-5">
                      <span className="text-[11px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-md bg-white/5 text-zinc-400 border border-white/10 group-hover:border-blue-500/30 group-hover:text-blue-400 transition-colors">
                        {service.categoryLabel}
                      </span>
                      <div className="p-2.5 rounded-xl bg-blue-500/10 text-blue-400 group-hover:bg-blue-600 group-hover:text-white transition-all duration-300 group-hover:rotate-6">
                        <Icon className="h-5 w-5" />
                      </div>
                    </div>

                    {/* Title & Subtitle */}
                    <h3 className="text-xl font-bold text-white group-hover:text-blue-400 transition-colors">
                      {service.title}
                    </h3>
                    <p className="text-xs font-semibold text-amber-400/90 mt-1">
                      {service.subtitle}
                    </p>

                    {/* Description */}
                    <p className="text-sm text-zinc-400 mt-3 leading-relaxed">
                      {service.description}
                    </p>

                    {/* Specs List */}
                    <div className="mt-5 pt-4 border-t border-white/5 space-y-2">
                      {service.specs.map((spec, i) => (
                        <div key={i} className="flex items-center gap-2 text-xs text-zinc-300">
                          <CheckCircle className="h-3.5 w-3.5 text-blue-400 shrink-0" />
                          <span>{spec}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Bottom Action Footer */}
                  <div className="mt-6 pt-4 border-t border-white/5 flex items-center justify-between">
                    <span className="text-[11px] font-medium text-zinc-400">
                      {service.highlight}
                    </span>
                    <a
                      href="#reservas"
                      className="inline-flex items-center gap-1.5 text-xs font-bold text-blue-400 hover:text-blue-300 group-hover:translate-x-1 transition-all"
                    >
                      <span>Cotizar / Agendar</span>
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </a>
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </motion.div>
      </div>
    </section>
  );
}
