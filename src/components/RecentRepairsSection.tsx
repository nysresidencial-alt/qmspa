"use client";

import { useState, useRef, useCallback } from "react";
import { SlidersHorizontal } from "lucide-react";

interface RepairWork {
  id: string;
  category: "bodywork" | "paint" | "polishing" | "wheels";
  title: string;
  vehicle: string;
  tags: string[];
  beforeImage: string;
  afterImage: string;
}

const defaultRepairs: RepairWork[] = [
  {
    id: "case-1",
    category: "bodywork",
    title: "Reparación de golpe trasero",
    vehicle: "Compacto plateado",
    tags: ["Chapa", "Pintura"],
    beforeImage: "https://images.unsplash.com/photo-1549399542-7e3f8b79c341?auto=format&fit=crop&w=800&q=80",
    afterImage: "https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=800&q=80",
  },
  {
    id: "case-2",
    category: "bodywork",
    title: "Abolladura de parking en puerta",
    vehicle: "Berlina azul oscuro",
    tags: ["Chapa"],
    beforeImage: "https://images.unsplash.com/photo-1502877338535-766e1452684a?auto=format&fit=crop&w=800&q=80",
    afterImage: "https://images.unsplash.com/photo-1552519507-da3b142c6e3d?auto=format&fit=crop&w=800&q=80",
  },
  {
    id: "case-3",
    category: "paint",
    title: "Pintura completa en cabina",
    vehicle: "Compacto rojo",
    tags: ["Pintura"],
    beforeImage: "https://images.unsplash.com/photo-1583121274602-3e2820c69888?auto=format&fit=crop&w=800&q=80",
    afterImage: "https://images.unsplash.com/photo-1617814076367-b759c7d7e738?auto=format&fit=crop&w=800&q=80",
  },
  {
    id: "case-4",
    category: "paint",
    title: "Rayón de llave, todo el lateral",
    vehicle: "Berlina blanca",
    tags: ["Pintura"],
    beforeImage: "https://images.unsplash.com/photo-1511919884226-fd3cad34687c?auto=format&fit=crop&w=800&q=80",
    afterImage: "https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?auto=format&fit=crop&w=800&q=80",
  },
  {
    id: "case-5",
    category: "polishing",
    title: "Eliminación de remolinos",
    vehicle: "Berlina negra",
    tags: ["Pulido"],
    beforeImage: "https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=800&q=80",
    afterImage: "https://images.unsplash.com/photo-1618843479313-40f8afb4b4d8?auto=format&fit=crop&w=800&q=80",
  },
  {
    id: "case-6",
    category: "polishing",
    title: "Recuperación de pintura oxidada",
    vehicle: "SUV gris de unos años",
    tags: ["Pulido"],
    beforeImage: "https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?auto=format&fit=crop&w=800&q=80",
    afterImage: "https://images.unsplash.com/photo-1519641471654-76ce0107ad1b?auto=format&fit=crop&w=800&q=80",
  },
  {
    id: "case-7",
    category: "wheels",
    title: "Llanta rozada en bordillo",
    vehicle: "Compacto blanco",
    tags: ["Llantas"],
    beforeImage: "https://images.unsplash.com/photo-1580273916550-e323be2ae537?auto=format&fit=crop&w=800&q=80",
    afterImage: "https://images.unsplash.com/photo-1578632767115-351597cf2477?auto=format&fit=crop&w=800&q=80",
  },
  {
    id: "case-8",
    category: "wheels",
    title: "Juego completo de llantas restaurado",
    vehicle: "Juego de 4 llantas de aleación",
    tags: ["Llantas"],
    beforeImage: "https://images.unsplash.com/photo-1617814076367-b759c7d7e738?auto=format&fit=crop&w=800&q=80",
    afterImage: "https://images.unsplash.com/photo-1578632767115-351597cf2477?auto=format&fit=crop&w=800&q=80",
  },
  {
    id: "case-9",
    category: "bodywork",
    title: "Reconstrucción de esquina delantera",
    vehicle: "SUV blanco",
    tags: ["Chapa", "Pintura"],
    beforeImage: "https://images.unsplash.com/photo-1549399542-7e3f8b79c341?auto=format&fit=crop&w=800&q=80",
    afterImage: "https://images.unsplash.com/photo-1519641471654-76ce0107ad1b?auto=format&fit=crop&w=800&q=80",
  },
  {
    id: "case-10",
    category: "paint",
    title: "Abolladura en el portón",
    vehicle: "Familiar gris oscuro",
    tags: ["Chapa", "Pintura"],
    beforeImage: "https://images.unsplash.com/photo-1502877338535-766e1452684a?auto=format&fit=crop&w=800&q=80",
    afterImage: "https://images.unsplash.com/photo-1552519507-da3b142c6e3d?auto=format&fit=crop&w=800&q=80",
  },
  {
    id: "case-11",
    category: "paint",
    title: "Roces en el parachoques delantero",
    vehicle: "SUV compacto verde oscuro",
    tags: ["Pintura"],
    beforeImage: "https://images.unsplash.com/photo-1583121274602-3e2820c69888?auto=format&fit=crop&w=800&q=80",
    afterImage: "https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=800&q=80",
  },
  {
    id: "case-12",
    category: "paint",
    title: "Pintura por impactos de piedra",
    vehicle: "Cupé deportivo azul marino",
    tags: ["Pintura"],
    beforeImage: "https://images.unsplash.com/photo-1511919884226-fd3cad34687c?auto=format&fit=crop&w=800&q=80",
    afterImage: "https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?auto=format&fit=crop&w=800&q=80",
  },
];

type CategoryFilter = "all" | "bodywork" | "paint" | "polishing" | "wheels";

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
        className="relative w-full aspect-[4/3] rounded-[16px] overflow-hidden cursor-ew-resize bg-[#151517] border border-[#2a2a2e]"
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

        {/* Badges */}
        <span className="absolute top-3.5 left-3.5 text-[10px] font-black tracking-wider uppercase px-2.5 py-1 rounded bg-[#f4f4f5] text-[#0b0b0c] shadow-md pointer-events-none">
          ANTES
        </span>
        <span className="absolute top-3.5 right-3.5 text-[10px] font-black tracking-wider uppercase px-2.5 py-1 rounded bg-[#e31b23] text-white shadow-md pointer-events-none">
          DESPUÉS
        </span>

        {/* Dividing Handle */}
        {sliderPos > 0 && sliderPos < 100 && (
          <div
            className="absolute inset-y-0 w-[2px] bg-white shadow-lg pointer-events-none flex items-center justify-center"
            style={{ left: `${sliderPos}%` }}
          >
            <div className="w-[30px] h-[30px] -ml-[14px] rounded-full bg-white text-black flex items-center justify-center shadow-2xl border border-black/20">
              <SlidersHorizontal className="w-3.5 h-3.5 text-[#0b0b0c]" />
            </div>
          </div>
        )}
      </div>

      {/* Info Under Photo */}
      <div className="mt-3.5 space-y-1">
        <h4 className="text-[17px] font-bold text-[#f4f4f5] group-hover:text-white transition-colors leading-snug">
          {item.title}
        </h4>
        <div className="text-[13px] text-[#8c8c93]">{item.vehicle}</div>

        <div className="flex flex-wrap gap-1.5 pt-1.5">
          {item.tags.map((t, idx) => (
            <span
              key={idx}
              className="text-[11px] font-medium text-[#8c8c93] px-2.5 py-0.5 rounded-full border border-[#3a3a40]"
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
    <section id="cases" className="pt-28 sm:pt-36 bg-[#0b0b0c]">
      <div className="max-w-[1320px] mx-auto px-4 sm:px-8">
        {/* Section Head */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div>
            <span className="ar-label block mb-3">03 TRABAJOS</span>
            <h2 className="ar-h2">Reparaciones recientes</h2>
          </div>
          <p className="text-sm sm:text-base text-[#8c8c93] max-w-xs leading-relaxed">
            Pasa por encima de una foto para ver el antes y el después.
          </p>
        </div>

        {/* Tab Pills */}
        <div className="flex items-center gap-2 p-1.5 rounded-full bg-[#151517] border border-[#2a2a2e] w-fit mb-12 overflow-x-auto max-w-full">
          {[
            { id: "all", label: "Todos" },
            { id: "bodywork", label: "Chapa" },
            { id: "paint", label: "Pintura" },
            { id: "polishing", label: "Pulido" },
            { id: "wheels", label: "Llantas" },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => {
                setActiveTab(tab.id as CategoryFilter);
                setShowAll(false);
              }}
              className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-all ${
                activeTab === tab.id
                  ? "bg-white text-[#0b0b0c] shadow-sm"
                  : "text-[#8c8c93] hover:text-[#f4f4f5]"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Cases Grid (4 cols desktop, 3 cols tablet, 2 cols mobile) */}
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
              className="h-11 px-7 rounded-full text-xs font-bold text-white bg-[#151517] hover:bg-[#1c1c1f] border border-[#2a2a2e] transition-colors"
            >
              {showAll ? "Ver menos" : `Ver más trabajos (${extraCount})`}
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
