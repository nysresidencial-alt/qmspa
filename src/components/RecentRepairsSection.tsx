"use client";

import { useState, useRef, useCallback, useEffect } from "react";
import { motion } from "framer-motion";
import { SlidersHorizontal } from "lucide-react";
import { getShowcaseWorks } from "@/app/actions/admin";
import { ScrollReveal } from "./MotionPrimitives";
import { RepairsGridSkeleton } from "./Skeletons";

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
    beforeImage:
      "https://images.unsplash.com/photo-1486006920555-c77dce18193b?auto=format&fit=crop&w=800&q=80",
    afterImage:
      "https://images.unsplash.com/photo-1580273916550-e323be2ae537?auto=format&fit=crop&w=800&q=80",
  },
  {
    id: "case-mec-2",
    category: "mechanics",
    title: "Sustitución de discos y pastillas cerámicas",
    vehicle: "Toyota RAV4 Hybrid",
    tags: ["Frenos Cerámicos", "Líquido DOT 4", "Garantía"],
    beforeImage:
      "https://images.unsplash.com/photo-1619642751034-765dfdf7c58e?auto=format&fit=crop&w=800&q=80",
    afterImage:
      "https://images.unsplash.com/photo-1520340356584-f9917d1eea6f?auto=format&fit=crop&w=800&q=80",
  },
  {
    id: "case-1",
    category: "bodywork",
    title: "Reparación de choque lateral y guardafangos",
    vehicle: "Toyota Hilux 2023",
    tags: ["Cancha de Estiraje", "Pintura al Horno"],
    beforeImage:
      "https://images.unsplash.com/photo-1549399542-7e3f8b79c341?auto=format&fit=crop&w=800&q=80",
    afterImage:
      "https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=800&q=80",
  },
  {
    id: "case-2",
    category: "bodywork",
    title: "Abolladura profunda en puerta y zócalo",
    vehicle: "Mazda 3 Sport",
    tags: ["Spotter Eléctrico", "Desabolladura"],
    beforeImage:
      "https://images.unsplash.com/photo-1502877338535-766e1452684a?auto=format&fit=crop&w=800&q=80",
    afterImage:
      "https://images.unsplash.com/photo-1552519507-da3b142c6e3d?auto=format&fit=crop&w=800&q=80",
  },
  {
    id: "case-3",
    category: "paint",
    title: "Pintura completa en cabina presurizada 60°C",
    vehicle: "Peugeot 208",
    tags: ["Pintura al Horno", "Tintometría OEM"],
    beforeImage:
      "https://images.unsplash.com/photo-1583121274602-3e2820c69888?auto=format&fit=crop&w=800&q=80",
    afterImage:
      "https://images.unsplash.com/photo-1617814076367-b759c7d7e738?auto=format&fit=crop&w=800&q=80",
  },
  {
    id: "case-4",
    category: "paint",
    title: "Rayón de llave en costado completo",
    vehicle: "Volkswagen Amarok V6",
    tags: ["Igualado de Color", "Barniz PPG"],
    beforeImage:
      "https://images.unsplash.com/photo-1511919884226-fd3cad34687c?auto=format&fit=crop&w=800&q=80",
    afterImage:
      "https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?auto=format&fit=crop&w=800&q=80",
  },
  {
    id: "case-5",
    category: "polishing",
    title: "Eliminación de remolinos & Sellado 9H",
    vehicle: "Hyundai Tucson 2022",
    tags: ["Pulido Espejo", "Sellado Cerámico"],
    beforeImage:
      "https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=800&q=80",
    afterImage:
      "https://images.unsplash.com/photo-1618843479313-40f8afb4b4d8?auto=format&fit=crop&w=800&q=80",
  },
  {
    id: "case-6",
    category: "polishing",
    title: "Recuperación de brillo y barniz envejecido",
    vehicle: "Ford Ranger XLT",
    tags: ["Detailing", "Pulido en 3 Pasos"],
    beforeImage:
      "https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?auto=format&fit=crop&w=800&q=80",
    afterImage:
      "https://images.unsplash.com/photo-1519641471654-76ce0107ad1b?auto=format&fit=crop&w=800&q=80",
  },
  {
    id: "case-7",
    category: "wheels",
    title: "Restauración de llanta diamantada rozada",
    vehicle: "Chevrolet Tracker",
    tags: ["Llantas", "Torneado Diamante"],
    beforeImage:
      "https://images.unsplash.com/photo-1580273916550-e323be2ae537?auto=format&fit=crop&w=800&q=80",
    afterImage:
      "https://images.unsplash.com/photo-1578632767115-351597cf2477?auto=format&fit=crop&w=800&q=80",
  },
  {
    id: "case-8",
    category: "wheels",
    title: "Juego de 4 llantas en negro brillante",
    vehicle: "Mitsubishi L200",
    tags: ["Pintura Electrostática", "Llantas"],
    beforeImage:
      "https://images.unsplash.com/photo-1617814076367-b759c7d7e738?auto=format&fit=crop&w=800&q=80",
    afterImage:
      "https://images.unsplash.com/photo-1578632767115-351597cf2477?auto=format&fit=crop&w=800&q=80",
  },
];

type CategoryFilter = "all" | "mechanics" | "bodywork" | "paint" | "polishing" | "wheels";

const CATEGORY_LABEL: Record<RepairWork["category"], string> = {
  mechanics: "Mecánica",
  bodywork: "Chapa & Estructura",
  paint: "Pintura al Horno",
  polishing: "Pulido & Detailing",
  wheels: "Llantas",
};

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

/**
 * Computes the automatic Before/After divider position (percentage from left).
 * Left side of divider = ANTES, Right side of divider = DESPUÉS.
 * Sweeps smoothly between 86% (mostly ANTES) and 14% (mostly DESPUÉS) with natural pauses.
 */
function getAutoSliderPos(elapsedMs: number): number {
  const CYCLE_MS = 6400;
  const MIN_POS = 12;
  const MAX_POS = 88;
  const p = ((elapsedMs % CYCLE_MS) + CYCLE_MS) % CYCLE_MS / CYCLE_MS;

  if (p < 0.18) {
    // Pause showing ANTES
    return MAX_POS;
  }
  if (p < 0.50) {
    // Smooth wipe revealing DESPUÉS (right -> left)
    const t = easeInOutCubic((p - 0.18) / 0.32);
    return MAX_POS - t * (MAX_POS - MIN_POS);
  }
  if (p < 0.72) {
    // Pause showcasing DESPUÉS
    return MIN_POS;
  }
  // Smooth wipe returning to ANTES (left -> right)
  const t = easeInOutCubic((p - 0.72) / 0.28);
  return MIN_POS + t * (MAX_POS - MIN_POS);
}

function BeforeAfterCard({ item, index }: { item: RepairWork; index: number }) {
  const [sliderPos, setSliderPos] = useState(88);
  const [isDragging, setIsDragging] = useState(false);
  const [isVisible, setIsVisible] = useState(false);
  const [beforeLoaded, setBeforeLoaded] = useState(false);
  const [afterLoaded, setAfterLoaded] = useState(false);

  const containerRef = useRef<HTMLDivElement>(null);
  const isManualRef = useRef(false);
  const resumeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const phaseOffsetMs = (index % 4) * 1150;

  // Observe visibility so offscreen cards don't waste animation frames
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => setIsVisible(entry.isIntersecting),
      { threshold: 0.15 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Automatic smooth Before/After sweep animation
  useEffect(() => {
    if (!isVisible) return;

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) {
      setSliderPos(50);
      return;
    }

    let rafId = 0;
    const startTime = performance.now();

    const tick = (now: number) => {
      if (!isManualRef.current) {
        const nextPos = getAutoSliderPos(now - startTime + phaseOffsetMs);
        setSliderPos(nextPos);
      }
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [isVisible, phaseOffsetMs]);

  useEffect(() => {
    return () => {
      if (resumeTimerRef.current) clearTimeout(resumeTimerRef.current);
    };
  }, []);

  const updatePosition = useCallback((clientX: number) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = clientX - rect.left;
    const percentage = Math.max(0, Math.min(100, (x / rect.width) * 100));
    setSliderPos(percentage);
  }, []);

  const handlePointerDown = (e: React.PointerEvent) => {
    if (resumeTimerRef.current) clearTimeout(resumeTimerRef.current);
    isManualRef.current = true;
    setIsDragging(true);
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    updatePosition(e.clientX);
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!isDragging) return;
    updatePosition(e.clientX);
  };

  const handlePointerUp = () => {
    setIsDragging(false);
    // Resume smooth auto-animation shortly after user finishes inspecting
    resumeTimerRef.current = setTimeout(() => {
      isManualRef.current = false;
    }, 1500);
  };

  const imagesReady = beforeLoaded && afterLoaded;

  return (
    <motion.article
      initial={{ opacity: 0, y: 28, scale: 0.98 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{
        duration: 0.6,
        delay: (index % 4) * 0.08,
        ease: [0.22, 1, 0.36, 1],
      }}
      className="flex flex-col group select-none"
    >
      {/* Auto-Animating Slider Viewport */}
      <div
        ref={containerRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        className="relative w-full aspect-[4/3] rounded-[18px] overflow-hidden cursor-ew-resize bg-slate-200 dark:bg-[#151517] border border-slate-200 dark:border-[#2a2a2e] shadow-sm hover:shadow-xl hover:border-[#009fe3]/50 transition-all touch-pan-y"
      >
        {/* Image Loading Skeleton */}
        {!imagesReady && (
          <div className="absolute inset-0 z-20 skeleton-shimmer" aria-hidden="true" />
        )}

        {/* Base Layer: ANTES (Left side of divider) */}
        <img
          src={item.beforeImage}
          alt={`Antes - ${item.title}`}
          onLoad={() => setBeforeLoaded(true)}
          onError={() => setBeforeLoaded(true)}
          draggable={false}
          className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-500 ${
            imagesReady ? "opacity-100" : "opacity-0"
          }`}
        />

        {/* Clipped Layer: DESPUÉS (Right side of divider, wipes smoothly across) */}
        <div
          className="absolute inset-0 w-full h-full overflow-hidden"
          style={{
            clipPath: `inset(0 0 0 ${sliderPos}%)`,
          }}
        >
          <img
            src={item.afterImage}
            alt={`Después - ${item.title}`}
            onLoad={() => setAfterLoaded(true)}
            onError={() => setAfterLoaded(true)}
            draggable={false}
            className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-500 ${
              imagesReady ? "opacity-100" : "opacity-0"
            }`}
          />
        </div>

        {/* Badges: ANTES (left) in charcoal, DESPUÉS (right) in QM Celeste */}
        <span
          className={`absolute top-3.5 left-3.5 z-10 text-[10px] font-black tracking-wider uppercase px-2.5 py-1 rounded-md bg-[#2d3139]/95 text-white shadow-md pointer-events-none transition-opacity duration-300 ${
            sliderPos > 22 ? "opacity-100" : "opacity-45"
          }`}
        >
          ANTES
        </span>
        <span
          className={`absolute top-3.5 right-3.5 z-10 text-[10px] font-black tracking-wider uppercase px-2.5 py-1 rounded-md bg-[#009fe3]/95 text-white shadow-md pointer-events-none transition-opacity duration-300 ${
            sliderPos < 78 ? "opacity-100" : "opacity-45"
          }`}
        >
          DESPUÉS
        </span>

        {/* Dividing Line & Circular Handle */}
        <div
          className="absolute inset-y-0 z-10 w-[2px] bg-white/95 shadow-[0_0_12px_rgba(0,0,0,0.45)] pointer-events-none flex items-center justify-center"
          style={{ left: `${sliderPos}%` }}
        >
          <div
            className={`w-[30px] h-[30px] -ml-[14px] rounded-full bg-white text-[#2d3139] flex items-center justify-center shadow-2xl border border-slate-200 transition-transform duration-200 ${
              isDragging ? "scale-115 ring-4 ring-[#009fe3]/30" : "scale-100"
            }`}
          >
            <SlidersHorizontal className="w-3.5 h-3.5 text-[#009fe3]" />
          </div>
        </div>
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
    </motion.article>
  );
}

export function RecentRepairsSection() {
  const [activeTab, setActiveTab] = useState<CategoryFilter>("all");
  const [showAll, setShowAll] = useState(false);
  const [repairs, setRepairs] = useState<RepairWork[]>(defaultRepairs);
  const [isLoading, setIsLoading] = useState(true);

  // Load real showcase works uploaded via /admin from Supabase
  useEffect(() => {
    let active = true;
    async function fetchWorks() {
      try {
        const res = await getShowcaseWorks();
        if (!active) return;
        if (res.success && Array.isArray(res.data) && res.data.length > 0) {
          const validCategories = ["mechanics", "bodywork", "paint", "polishing", "wheels"];
          const dbWorks: RepairWork[] = res.data.map((w) => {
            const cat = (
              validCategories.includes(w.category) ? w.category : "bodywork"
            ) as RepairWork["category"];
            return {
              id: w.id,
              category: cat,
              title: w.title,
              vehicle: w.vehicle,
              tags: [CATEGORY_LABEL[cat], w.repairTime || "Taller QM"],
              beforeImage: w.beforeImage,
              afterImage: w.afterImage,
            };
          });
          setRepairs([...dbWorks, ...defaultRepairs]);
        }
      } catch (err) {
        console.error("Error loading showcase works:", err);
      } finally {
        if (active) setIsLoading(false);
      }
    }
    fetchWorks();
    return () => {
      active = false;
    };
  }, []);

  const filtered =
    activeTab === "all"
      ? repairs
      : repairs.filter((item) => item.category === activeTab);

  const visibleCases = showAll ? filtered : filtered.slice(0, 8);
  const extraCount = Math.max(0, filtered.length - 8);

  return (
    <section
      id="cases"
      className="pt-28 sm:pt-36 pb-20 bg-slate-50 dark:bg-[#0b0f14] transition-colors"
    >
      <div className="max-w-[1320px] mx-auto px-4 sm:px-8">
        {/* Section Head with Scroll Reveal */}
        <ScrollReveal>
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
            <div>
              <span className="ar-label block mb-3 text-[#009fe3]">03 TRABAJOS</span>
              <h2 className="text-4xl sm:text-6xl lg:text-[72px] font-black tracking-[-0.035em] text-[#0f172a] dark:text-[#f8fafc] leading-[0.95]">
                Reparaciones recientes
              </h2>
            </div>
            <p className="text-sm sm:text-base text-[#334155] dark:text-[#94a3b8] font-medium max-w-sm leading-relaxed">
              Comparación automática del antes y después en cada trabajo. Si quieres inspeccionar un detalle, también puedes deslizar manualmente.
            </p>
          </div>
        </ScrollReveal>

        {/* Tab Pills */}
        <ScrollReveal delay={0.1}>
          <div className="flex items-center gap-1.5 p-1.5 rounded-full bg-white dark:bg-[#101620] border border-slate-200 dark:border-[#1e293b] w-full sm:w-fit mb-10 sm:mb-12 overflow-x-auto no-scrollbar max-w-full shadow-sm">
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
                className={`px-4 py-1.5 rounded-full text-xs font-bold transition-all whitespace-nowrap ${
                  activeTab === tab.id
                    ? "bg-[#009fe3] text-white shadow-md shadow-[#009fe3]/25"
                    : "text-[#475569] dark:text-[#94a3b8] hover:text-[#0f172a] dark:hover:text-white"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </ScrollReveal>

        {/* Cases Grid with Skeleton Loading State */}
        {isLoading ? (
          <RepairsGridSkeleton count={8} />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-5 gap-y-9">
            {visibleCases.map((item, idx) => (
              <BeforeAfterCard key={item.id} item={item} index={idx} />
            ))}
          </div>
        )}

        {/* Show More Button */}
        {!isLoading && filtered.length > 8 && (
          <ScrollReveal delay={0.1} className="mt-14 text-center">
            <button
              onClick={() => setShowAll(!showAll)}
              className="h-11 px-7 rounded-full text-xs font-bold text-[#0f172a] dark:text-white bg-white dark:bg-[#101620] hover:bg-slate-100 dark:hover:bg-[#161e2c] border border-slate-200 dark:border-[#1e293b] shadow-sm transition-colors"
            >
              {showAll ? "Ver menos" : `Ver más trabajos (${extraCount})`}
            </button>
          </ScrollReveal>
        )}
      </div>
    </section>
  );
}
