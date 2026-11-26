"use client";

import { useState, useRef, useCallback } from "react";
import { SlidersHorizontal } from "lucide-react";

interface RepairWork {
  id: string;
  category: "mechanics" | "bodywork" | "paint" | "polishing" | "wheels";
  title: string;
  vehicle: string;
  tags: string[];
  beforeImage: string;
  afterImage: string;
}

const defaultRepairs: RepairWork[] = [
  {
    id: "case-mec-1",
    category: "mechanics",
    title: "Mantenimiento 40.000 km y kit de distribución",
    vehicle: "Nissan Qashqai 2.0",
    tags: ["Mantención por Pauta", "Kit Distribución", "Scanner OK"],
    beforeImage: "https://images.unsplash.com/photo-1486006920555-c77dce18193b?auto=format&fit=crop&w=800&q=80",
    afterImage: "https://images.unsplash.com/photo-1580273916550-e323be2ae537?auto=format&fit=crop&w=800&q=80",
  },
  {
    id: "case-mec-2",
    category: "mechanics",
    title: "Sustitución de discos y pastillas cerámicas",
    vehicle: "Toyota RAV4 Hybrid",
    tags: ["Frenos Cerámicos", "Líquido DOT 4", "Garantía"],
    beforeImage: "https://images.unsplash.com/photo-1619642751034-765dfdf7c58e?auto=format&fit=crop&w=800&q=80",
    afterImage: "https://images.unsplash.com/photo-1520340356584-f9917d1eea6f?auto=format&fit=crop&w=800&q=80",
  },
  {
    id: "case-1",
    category: "bodywork",
    title: "Reparación de choque lateral y guardafangos",
    vehicle: "Toyota Hilux 2023",
    tags: ["Cancha de Estiraje", "Pintura al Horno"],
    beforeImage: "https://images.unsplash.com/photo-1549399542-7e3f8b79c341?auto=format&fit=crop&w=800&q=80",
    afterImage: "https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=800&q=80",
  },
  {
    id: "case-2",
    category: "bodywork",
    title: "Abolladura profunda en puerta y zócalo",
    vehicle: "Mazda 3 Sport",
    tags: ["Spotter Eléctrico", "Desabolladura"],
    beforeImage: "https://images.unsplash.com/photo-1502877338535-766e1452684a?auto=format&fit=crop&w=800&q=80",
    afterImage: "https://images.unsplash.com/photo-1552519507-da3b142c6e3d?auto=format&fit=crop&w=800&q=80",
  },
  {
    id: "case-3",
    category: "paint",
    title: "Pintura completa en cabina presurizada 60°C",
    vehicle: "Peugeot 208",
    tags: ["Pintura al Horno", "Tintometría OEM"],
    beforeImage: "https://images.unsplash.com/photo-1583121274602-3e2820c69888?auto=format&fit=crop&w=800&q=80",
    afterImage: "https://images.unsplash.com/photo-1617814076367-b759c7d7e738?auto=format&fit=crop&w=800&q=80",
  },
  {
    id: "case-4",
    category: "paint",
    title: "Rayón de llave en costado completo",
    vehicle: "Volkswagen Amarok V6",
    tags: ["Igualado de Color", "Barniz PPG"],
    beforeImage: "https://images.unsplash.com/photo-1511919884226-fd3cad34687c?auto=format&fit=crop&w=800&q=80",
    afterImage: "https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?auto=format&fit=crop&w=800&q=80",
  },
  {
    id: "case-5",
    category: "polishing",
    title: "Eliminación de remolinos & Sellado 9H",
    vehicle: "Hyundai Tucson 2022",
    tags: ["Pulido Espejo", "Sellado Cerámico"],
    beforeImage: "https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=800&q=80",
    afterImage: "https://images.unsplash.com/photo-1618843479313-40f8afb4b4d8?auto=format&fit=crop&w=800&q=80",
  },
  {
    id: "case-6",
    category: "polishing",
    title: "Recuperación de brillo y barniz envejecido",
    vehicle: "Ford Ranger XLT",
    tags: ["Detailing", "Pulido en 3 Pasos"],
    beforeImage: "https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?auto=format&fit=crop&w=800&q=80",
    afterImage: "https://images.unsplash.com/photo-1519641471654-76ce0107ad1b?auto=format&fit=crop&w=800&q=80",
  },
  {
    id: "case-7",
    category: "wheels",
    title: "Restauración de llanta diamantada rozada",
    vehicle: "Chevrolet Tracker",
    tags: ["Llantas", "Torneado Diamante"],
    beforeImage: "https://images.unsplash.com/photo-1580273916550-e323be2ae537?auto=format&fit=crop&w=800&q=80",
    afterImage: "https://images.unsplash.com/photo-1578632767115-351597cf2477?auto=format&fit=crop&w=800&q=80",
  },
  {
    id: "case-8",
    category: "wheels",
    title: "Juego de 4 llantas en negro brillante",
    vehicle: "Mitsubishi L200",
    tags: ["Pintura Electrostática", "Llantas"],
    beforeImage: "https://images.unsplash.com/photo-1617814076367-b759c7d7e738?auto=format&fit=crop&w=800&q=80",
    afterImage: "https://images.unsplash.com/photo-1578632767115-351597cf2477?auto=format&fit=crop&w=800&q=80",
  },
];

type CategoryFilter = "all" | "mechanics" | "bodywork" | "paint" | "polishing" | "wheels";

function BeforeAfterCard({ item }: { item: RepairWork }) {
  const [sliderPos, setSliderPos] = useState(0); // 0 = shows Antes; moves to reveal Después
  const containerRef = useRef<HTMLDivElement>(null);
  const isDragging = useRef(false);

  const updatePosition = useCallback((clientX: number) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = clientX - rect.left;
    const percentage = Math.max(0, Math.min(100, (x / rect.width) * 100));
    setSliderPos(percentage);
  }, []);

  const handlePointerDown = (e: React.PointerEvent) => {
    isDragging.current = true;
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
    updatePosition(e.clientX);
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!isDragging.current) return;
    updatePosition(e.clientX);
  };

  const handlePointerUp = (e: React.PointerEvent) => {
    isDragging.current = false;
  };

  return (
    <article className="flex flex-col group select-none">
      {/* Slider Viewport */}
      <div
        ref={containerRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onMouseEnter={() => setSliderPos(50)}
        onMouseLeave={() => setSliderPos(0)}
        className="relative w-full aspect-[4/3] rounded-[18px] overflow-hidden cursor-ew-resize bg-slate-200 dark:bg-[#151517] border border-slate-200 dark:border-[#2a2a2e] shadow-sm hover:shadow-xl transition-all"
      >
        {/* Base Layer: ANTES */}
        <img
          src={item.beforeImage}
          alt={`Antes - ${item.title}`}
          className="absolute inset-0 w-full h-full object-cover"
        />

        {/* Clipped Layer: DESPUÉS */}
        <div
          className="absolute inset-0 w-full h-full overflow-hidden"
          style={{
            clipPath: `inset(0 calc(100% - ${sliderPos}%) 0 0)`,
          }}
        >
          <img
            src={item.afterImage}
            alt={`Después - ${item.title}`}
            className="absolute inset-0 w-full h-full object-cover"
          />
        </div>

        {/* Badges: ANTES in charcoal, DESPUÉS in QM Celeste */}
        <span className="absolute top-3.5 left-3.5 text-[10px] font-black tracking-wider uppercase px-2.5 py-1 rounded-md bg-[#2d3139] text-white shadow-md pointer-events-none">
          ANTES
        </span>
        <span className="absolute top-3.5 right-3.5 text-[10px] font-black tracking-wider uppercase px-2.5 py-1 rounded-md bg-[#009fe3] text-white shadow-md pointer-events-none">
          DESPUÉS
        </span>

        {/* Dividing Handle */}
        {sliderPos > 0 && sliderPos < 100 && (
          <div
            className="absolute inset-y-0 w-[2px] bg-white shadow-lg pointer-events-none flex items-center justify-center"
            style={{ left: `${sliderPos}%` }}
          >
            <div className="w-[30px] h-[30px] -ml-[14px] rounded-full bg-white text-[#2d3139] flex items-center justify-center shadow-2xl border border-slate-300">
              <SlidersHorizontal className="w-3.5 h-3.5 text-[#009fe3]" />
            </div>
          </div>
        )}
      </div>

      {/* Info Under Photo */}
      <div className="mt-3.5 space-y-1">
        <h4 className="text-[17px] font-black text-[#0f172a] dark:text-[#f8fafc] group-hover:text-[#009fe3] transition-colors leading-snug">
          {item.title}
        </h4>
        <div className="text-[13px] font-semibold text-[#475569] dark:text-[#94a3b8]">
          {item.vehicle}
        </div>

        <div className="flex flex-wrap gap-1.5 pt-1.5">
          {item.tags.map((t, idx) => (
            <span
              key={idx}
              className="text-[11px] font-bold text-[#334155] dark:text-[#94a3b8] px-2.5 py-0.5 rounded-full bg-slate-100 dark:bg-[#161e2c] border border-slate-200 dark:border-[#1e293b]"
            >
              {t}
            </span>
          ))}
        </div>
      </div>
    </article>
  );
}

export function RecentRepairsSection() {
  const [activeTab, setActiveTab] = useState<CategoryFilter>("all");
  const [showAll, setShowAll] = useState(false);

  const filtered =
    activeTab === "all"
      ? defaultRepairs
      : defaultRepairs.filter((item) => item.category === activeTab);

  const visibleCases = showAll ? filtered : filtered.slice(0, 8);
  const extraCount = Math.max(0, filtered.length - 8);

  return (
    <section id="cases" className="pt-28 sm:pt-36 bg-slate-50 dark:bg-[#0b0f14] transition-colors">
      <div className="max-w-[1320px] mx-auto px-4 sm:px-8">
        {/* Section Head with guaranteed high-contrast typography */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div>
            <span className="ar-label block mb-3 text-[#009fe3]">03 TRABAJOS</span>
            <h2 className="text-4xl sm:text-6xl lg:text-[72px] font-black tracking-[-0.035em] text-[#0f172a] dark:text-[#f8fafc] leading-[0.95]">
              Reparaciones recientes
            </h2>
          </div>
          <p className="text-sm sm:text-base text-[#334155] dark:text-[#94a3b8] font-medium max-w-sm leading-relaxed">
            Pasa el cursor sobre la foto para ver el antes y el después con acabado de fábrica.
          </p>
        </div>

        {/* Tab Pills */}
        <div className="flex items-center gap-1.5 p-1.5 rounded-full bg-white dark:bg-[#101620] border border-slate-200 dark:border-[#1e293b] w-fit mb-12 overflow-x-auto max-w-full shadow-sm">
          {[
            { id: "all", label: "Todos" },
            { id: "mechanics", label: "🔧 Mecánica & Scanner" },
            { id: "bodywork", label: "Chapa & Estructura" },
            { id: "paint", label: "Pintura al Horno" },
            { id: "polishing", label: "Pulido & Detailing" },
            { id: "wheels", label: "Llantas" },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => {
                setActiveTab(tab.id as CategoryFilter);
                setShowAll(false);
              }}
              className={`px-4 py-1.5 rounded-full text-xs font-bold transition-all ${
                activeTab === tab.id
                  ? "bg-[#009fe3] text-white shadow-md shadow-[#009fe3]/25"
                  : "text-[#475569] dark:text-[#94a3b8] hover:text-[#0f172a] dark:hover:text-white"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Cases Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-5 gap-y-9">
          {visibleCases.map((item) => (
            <BeforeAfterCard key={item.id} item={item} />
          ))}
        </div>

        {/* Show More Button */}
        {filtered.length > 8 && (
          <div className="mt-14 text-center">
            <button
              onClick={() => setShowAll(!showAll)}
              className="h-11 px-7 rounded-full text-xs font-bold text-[#0f172a] dark:text-white bg-white dark:bg-[#101620] hover:bg-slate-100 dark:hover:bg-[#161e2c] border border-slate-200 dark:border-[#1e293b] shadow-sm transition-colors"
            >
              {showAll ? "Ver menos" : `Ver más trabajos (${extraCount})`}
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
