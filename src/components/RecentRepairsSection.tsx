"use client";

import { useState, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  CarFront,
  Clock,
  Sparkles,
  ChevronLeft,
  ChevronRight,
  ShieldCheck,
  CheckCircle,
  Maximize2,
  SlidersHorizontal,
} from "lucide-react";

interface RepairCase {
  id: string;
  vehicle: string;
  title: string;
  category: string;
  damageDesc: string;
  repairDesc: string;
  duration: string;
  tags: string[];
  // SVG representations or image URLs for Before & After
  beforeColor: string;
  afterColor: string;
  beforeBadge: string;
  afterBadge: string;
  beforeDamageNote: string;
  afterFinishNote: string;
}

const repairCases: RepairCase[] = [
  {
    id: "case-1",
    vehicle: "Toyota Hilux 2023",
    title: "Desabolladura de Puerta y Costado Trasero + Pintura en Horno",
    category: "Chapa & Pintura",
    damageDesc: "Colisión lateral con deformación pronunciada en lámina de puerta y guardafangos trasero.",
    repairDesc: "Tracción con spotter eléctrico, conformación de nervios sin masilla excesiva, aplicación de fondo epóxico y 2 capas de barniz PPG secado en horno a 60°C.",
    duration: "4 días hábiles",
    tags: ["Horno Presurizado", "Spotter Eléctrico", "Tintometría Oficial"],
    beforeColor: "#475569",
    afterColor: "#2563eb",
    beforeBadge: "ESTADO INICIAL: CHOQUE LATERAL",
    afterBadge: "FINALIZADO: ACABADO DE FÁBRICA",
    beforeDamageNote: "Hundimiento de 45mm con quiebre de nervadura y desprendimiento de barniz",
    afterFinishNote: "Curvatura original recuperada al 100%, tono igualado por espectrofotómetro",
  },
  {
    id: "case-2",
    vehicle: "Mazda CX-5 2022 (Soul Red Crystal)",
    title: "Reconstrucción Parachoques Frontal y Óptica Izquierda",
    category: "Pintura Tricapa",
    damageDesc: "Impacto frontal con fractura de soportes plásticos de parachoque y rayones profundos en capó.",
    repairDesc: "Termofusión de plásticos automotrices, alineación milimétrica de luces con carrocería, igualación de color multicapa (Soul Red 46V) en cabina presurizada.",
    duration: "3 días hábiles",
    tags: ["Color Tricapa 46V", "Termofusión Plástica", "Secado Infrarrojo"],
    beforeColor: "#334155",
    afterColor: "#dc2626",
    beforeBadge: "ESTADO INICIAL: FRACTURA FRONTAL",
    afterBadge: "FINALIZADO: LÍNEA ORIGINAL MAZDA",
    beforeDamageNote: "Parachoque descolgado, soportes rotos y panel rayado hasta la base",
    afterFinishNote: "Profundidad metálica idéntica a fábrica, sin marcas de unión ni halos",
  },
  {
    id: "case-3",
    vehicle: "Ford Ranger 2021",
    title: "Enderezado Estructural en Cancha de Estiraje + Puerta Pickup",
    category: "Estructura Pesada",
    damageDesc: "Impacto trasero con desalineación de puntas de chasis y portón abollado.",
    repairDesc: "Medición y tracción en cancha de estiraje computarizada hasta recuperar cotas originales. Reparación y pintura completa de portalón trasero.",
    duration: "5 días hábiles",
    tags: ["Cancha de Estiraje", "Escuadra de Chasis", "Flotas & Pickups"],
    beforeColor: "#1e293b",
    afterColor: "#0284c7",
    beforeBadge: "ESTADO INICIAL: CHASIS DESALINEADO",
    afterBadge: "FINALIZADO: COTAS RECUPERADAS",
    beforeDamageNote: "Desviación de 18mm en eje de chasis y descuadre de luces entre paneles",
    afterFinishNote: "Tolerancia milimétrica certificada para inspección técnica y seguridad",
  },
];

export function RecentRepairsSection() {
  const [activeCaseIndex, setActiveCaseIndex] = useState(0);
  const [sliderPosition, setSliderPosition] = useState(50); // percentage 0 to 100
  const containerRef = useRef<HTMLDivElement>(null);
  const isDragging = useRef(false);

  const activeCase = repairCases[activeCaseIndex];

  const handleMove = useCallback((clientX: number) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = clientX - rect.left;
    const percentage = Math.max(5, Math.min(95, (x / rect.width) * 100));
    setSliderPosition(percentage);
  }, []);

  const handleTouchMove = (e: React.TouchEvent) => {
    handleMove(e.touches[0].clientX);
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging.current) return;
    handleMove(e.clientX);
  };

  const startDragging = () => {
    isDragging.current = true;
  };

  const stopDragging = () => {
    isDragging.current = false;
  };

  return (
    <section id="reparaciones" className="py-24 relative bg-[#06080b] border-t border-white/5">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-12">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-400 text-xs font-semibold uppercase tracking-wider mb-3">
              <Sparkles className="h-3.5 w-3.5" />
              <span>Resultados Visibles</span>
            </div>
            <h2 className="text-3xl sm:text-5xl font-black tracking-tight text-white">
              REPARACIONES RECIENTES
            </h2>
            <p className="mt-3 text-zinc-400 max-w-xl text-sm sm:text-base">
              Arrastra el control deslizante para comparar el daño inicial contra el acabado
              entregado tras pasar por nuestra cabina de pintura y cancha de estiraje.
            </p>
          </div>

          {/* Selector de caso */}
          <div className="mt-6 md:mt-0 flex items-center gap-2">
            <span className="text-xs font-semibold text-zinc-400 mr-2">
              Caso {activeCaseIndex + 1} de {repairCases.length}
            </span>
            <button
              onClick={() =>
                setActiveCaseIndex((prev) => (prev > 0 ? prev - 1 : repairCases.length - 1))
              }
              className="p-2 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-white transition-colors"
              aria-label="Caso anterior"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              onClick={() =>
                setActiveCaseIndex((prev) => (prev < repairCases.length - 1 ? prev + 1 : 0))
              }
              className="p-2 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-white transition-colors"
              aria-label="Siguiente caso"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Case Switcher Tabs */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-8">
          {repairCases.map((item, idx) => (
            <button
              key={item.id}
              onClick={() => {
                setActiveCaseIndex(idx);
                setSliderPosition(50);
              }}
              className={`p-4 rounded-xl text-left border transition-all ${
                activeCaseIndex === idx
                  ? "bg-blue-600/10 border-blue-500/50 shadow-lg shadow-blue-500/10"
                  : "bg-white/[0.02] border-white/5 hover:border-white/15"
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-blue-400">
                  {item.category}
                </span>
                <span className="text-[11px] text-zinc-400 flex items-center gap-1">
                  <Clock className="h-3 w-3" />
                  {item.duration}
                </span>
              </div>
              <h4 className="text-sm font-bold text-white mt-1 line-clamp-1">{item.vehicle}</h4>
              <p className="text-xs text-zinc-400 mt-0.5 line-clamp-1">{item.title}</p>
            </button>
          ))}
        </div>

        {/* Before / After Interactive Container */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Main Visual Slider (8 cols) */}
          <div className="lg:col-span-8">
            <div
              ref={containerRef}
              onMouseDown={startDragging}
              onMouseUp={stopDragging}
              onMouseLeave={stopDragging}
              onMouseMove={handleMouseMove}
              onTouchMove={handleTouchMove}
              className="relative w-full aspect-[16/10] sm:aspect-[16/9] rounded-2xl overflow-hidden border border-white/10 shadow-2xl bg-[#0b0e14] cursor-ew-resize select-none"
            >
              {/* After Layer (Full width underneath) */}
              <div className="absolute inset-0 flex flex-col justify-between p-6 sm:p-8 bg-gradient-to-br from-[#0c1322] via-[#0f172a] to-[#0a0e17]">
                {/* Visual Representation of Vehicle After QM Work */}
                <div className="absolute inset-0 flex items-center justify-center opacity-90 pointer-events-none">
                  <div className="w-full max-w-lg px-4 flex flex-col items-center">
                    <div className="w-48 h-48 sm:w-64 sm:h-64 rounded-full bg-blue-500/10 border border-blue-500/30 flex items-center justify-center relative shadow-2xl shadow-blue-500/20">
                      <div className="w-36 h-36 sm:w-48 sm:h-48 rounded-full bg-gradient-to-tr from-blue-600/30 to-amber-400/20 flex items-center justify-center">
                        <CarFront className="w-20 h-20 sm:w-28 sm:h-28 text-white drop-shadow-lg" />
                      </div>
                      <div className="absolute -top-3 px-3 py-1 rounded-full bg-emerald-500 text-black text-[11px] font-black uppercase tracking-wider shadow-lg">
                        100% Restaurado
                      </div>
                    </div>
                  </div>
                </div>

                {/* Top Badge: Despues */}
                <div className="relative z-10 flex justify-end">
                  <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-500/20 border border-emerald-500/40 text-emerald-400 text-xs font-bold uppercase tracking-wider backdrop-blur-md">
                    <CheckCircle className="h-3.5 w-3.5" />
                    <span>DESPUÉS · ENTREGA QM</span>
                  </div>
                </div>

                {/* Bottom Spec */}
                <div className="relative z-10 max-w-md ml-auto text-right">
                  <p className="text-xs sm:text-sm font-semibold text-white bg-black/60 backdrop-blur-md p-3 rounded-xl border border-white/10 inline-block">
                    {activeCase.afterFinishNote}
                  </p>
                </div>
              </div>

              {/* Before Layer (Clipped to sliderPosition) */}
              <div
                className="absolute inset-y-0 left-0 overflow-hidden"
                style={{ width: `${sliderPosition}%` }}
              >
                <div
                  className="absolute inset-y-0 left-0 flex flex-col justify-between p-6 sm:p-8 bg-gradient-to-br from-[#1a1c23] via-[#14151b] to-[#0e0f14]"
                  style={{
                    width: containerRef.current ? `${containerRef.current.offsetWidth}px` : "100%",
                  }}
                >
                  {/* Visual Representation of Damaged Vehicle */}
                  <div className="absolute inset-0 flex items-center justify-center opacity-75 pointer-events-none">
                    <div className="w-full max-w-lg px-4 flex flex-col items-center">
                      <div className="w-48 h-48 sm:w-64 sm:h-64 rounded-full bg-red-500/10 border border-dashed border-red-500/40 flex items-center justify-center relative">
                        <div className="w-36 h-36 sm:w-48 sm:h-48 rounded-full bg-gradient-to-tr from-zinc-800 to-zinc-900 flex items-center justify-center">
                          <CarFront className="w-20 h-20 sm:w-28 sm:h-28 text-zinc-400" />
                        </div>
                        <div className="absolute -top-3 px-3 py-1 rounded-full bg-rose-600 text-white text-[11px] font-black uppercase tracking-wider shadow-lg">
                          Impacto / Rayones
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Top Badge: Antes */}
                  <div className="relative z-10 flex justify-start">
                    <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-rose-500/20 border border-rose-500/40 text-rose-400 text-xs font-bold uppercase tracking-wider backdrop-blur-md">
                      <span>ANTES · RECEPCIÓN EN TALLER</span>
                    </div>
                  </div>

                  {/* Bottom Spec */}
                  <div className="relative z-10 max-w-md text-left">
                    <p className="text-xs sm:text-sm font-semibold text-zinc-300 bg-black/60 backdrop-blur-md p-3 rounded-xl border border-white/10 inline-block">
                      {activeCase.beforeDamageNote}
                    </p>
                  </div>
                </div>
              </div>

              {/* Draggable Divider Handle */}
              <div
                className="absolute inset-y-0 w-1 bg-white shadow-[0_0_15px_rgba(255,255,255,0.7)] cursor-ew-resize flex items-center justify-center pointer-events-none"
                style={{ left: `${sliderPosition}%` }}
              >
                <div className="w-8 h-8 -ml-3.5 rounded-full bg-white text-black font-black text-xs flex items-center justify-center shadow-2xl border-2 border-blue-500 pointer-events-auto">
                  <SlidersHorizontal className="h-4 w-4 text-blue-600" />
                </div>
              </div>
            </div>

            {/* Slider Drag Hint */}
            <div className="flex items-center justify-between text-xs text-zinc-400 mt-3 px-1">
              <span>◀ Daño al ingresar</span>
              <span className="font-semibold text-blue-400">
                Desliza con el cursor o el dedo para comparar
              </span>
              <span>Acabado QM entregado ▶</span>
            </div>
          </div>

          {/* Case Technical Report (4 cols) */}
          <div className="lg:col-span-4 rounded-2xl bg-[#0f141d] p-6 border border-white/10 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-4">
                <span className="text-xs font-bold uppercase tracking-wider px-2.5 py-1 rounded bg-blue-500/10 text-blue-400 border border-blue-500/20">
                  {activeCase.category}
                </span>
                <span className="text-xs text-zinc-400 font-medium flex items-center gap-1">
                  <Clock className="h-3.5 w-3.5 text-amber-400" />
                  {activeCase.duration}
                </span>
              </div>

              <h3 className="text-xl font-black text-white">{activeCase.vehicle}</h3>
              <p className="text-xs font-semibold text-zinc-400 mt-1">{activeCase.title}</p>

              <div className="mt-5 space-y-4">
                <div className="p-3.5 rounded-xl bg-white/[0.02] border border-white/5">
                  <p className="text-[11px] uppercase font-bold text-rose-400 tracking-wider">
                    Condición de Ingreso
                  </p>
                  <p className="text-xs text-zinc-300 mt-1 leading-relaxed">
                    {activeCase.damageDesc}
                  </p>
                </div>

                <div className="p-3.5 rounded-xl bg-white/[0.02] border border-white/5">
                  <p className="text-[11px] uppercase font-bold text-emerald-400 tracking-wider">
                    Solución QM Aplicada
                  </p>
                  <p className="text-xs text-zinc-300 mt-1 leading-relaxed">
                    {activeCase.repairDesc}
                  </p>
                </div>
              </div>

              {/* Tags */}
              <div className="mt-5 flex flex-wrap gap-1.5">
                {activeCase.tags.map((tag, idx) => (
                  <span
                    key={idx}
                    className="text-[10px] font-semibold text-zinc-300 px-2 py-0.5 rounded bg-white/5 border border-white/10"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>

            <div className="mt-6 pt-4 border-t border-white/10">
              <a
                href="#reservas"
                className="w-full inline-flex items-center justify-center gap-2 py-3 rounded-xl font-bold text-xs text-white bg-blue-600 hover:bg-blue-500 shadow-lg shadow-blue-600/30 transition-all"
              >
                <span>Cotizar reparación para mi auto</span>
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
