"use client";

import { useState, useEffect, useMemo, useCallback, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Check,
  X,
  Calendar as CalendarIcon,
  Clock,
  Wrench,
  Flame,
  ShieldCheck,
  ChevronRight,
  ChevronLeft,
  Sparkles,
  Hammer,
  Car,
  Phone,
  MessageCircle,
  AlertCircle,
  Loader2,
  CalendarPlus,
  MapPin,
} from "lucide-react";
import { ScrollReveal } from "./MotionPrimitives";
import {
  BOOKING_CATEGORIES,
  BookingCategoryKey,
  formatCLP,
  getDivisionGroup,
  getSlotsForDate,
} from "@/lib/defaultServices";
import {
  getBookingServices,
  getMonthAvailability,
  getDaySlots,
  createBooking,
  type DayAvailabilitySummary,
} from "@/app/actions/booking";

interface CatalogService {
  id: string;
  slug: string;
  name: string;
  category: string;
  description: string;
  durationMin: number;
  durationLabel: string | null;
  priceFrom: number | null;
}

type CarView = "left" | "right" | "top" | "front" | "rear";

interface Hotspot {
  id: string;
  name: string;
  x: number;
  y: number;
}

const carHotspots: Record<CarView, Hotspot[]> = {
  left: [
    { id: "parachoque-del", name: "Parachoques delantero", x: 14, y: 64 },
    { id: "faro-del", name: "Faro delantero", x: 20, y: 52 },
    { id: "guardabarros-del", name: "Guardabarros delantero", x: 26, y: 55 },
    { id: "rueda-del", name: "Rueda delantera", x: 26, y: 73 },
    { id: "retrovisor-izq", name: "Retrovisor lateral", x: 40, y: 44 },
    { id: "puerta-del", name: "Puerta delantera", x: 45, y: 58 },
    { id: "puerta-tras", name: "Puerta trasera", x: 60, y: 58 },
    { id: "techo-lat", name: "Línea de techo", x: 52, y: 32 },
    { id: "faldon", name: "Faldón inferior", x: 53, y: 72 },
    { id: "rueda-tras", name: "Rueda trasera", x: 75, y: 73 },
    { id: "aleta-tras", name: "Aleta trasera", x: 78, y: 54 },
    { id: "parachoque-tras", name: "Parachoques trasero", x: 88, y: 64 },
  ],
  right: [
    { id: "parachoque-tras-r", name: "Parachoques trasero", x: 12, y: 64 },
    { id: "aleta-tras-r", name: "Aleta trasera", x: 22, y: 54 },
    { id: "rueda-tras-r", name: "Rueda trasera", x: 25, y: 73 },
    { id: "puerta-tras-r", name: "Puerta trasera", x: 40, y: 58 },
    { id: "puerta-del-r", name: "Puerta delantera", x: 55, y: 58 },
    { id: "retrovisor-der", name: "Retrovisor lateral", x: 60, y: 44 },
    { id: "guardabarros-del-r", name: "Guardabarros delantero", x: 74, y: 55 },
    { id: "rueda-del-r", name: "Rueda delantera", x: 74, y: 73 },
    { id: "faro-del-r", name: "Faro delantero", x: 80, y: 52 },
    { id: "parachoque-del-r", name: "Parachoques delantero", x: 86, y: 64 },
  ],
  top: [
    { id: "parachoque-f", name: "Parachoques delantero", x: 50, y: 10 },
    { id: "capo-top", name: "Capó", x: 50, y: 24 },
    { id: "parabrisas", name: "Parabrisas", x: 50, y: 40 },
    { id: "techo-top", name: "Techo completo", x: 50, y: 55 },
    { id: "luneta", name: "Luneta trasera", x: 50, y: 70 },
    { id: "maletero-top", name: "Maletero / Portón", x: 50, y: 82 },
    { id: "parachoque-r", name: "Parachoques trasero", x: 50, y: 92 },
  ],
  front: [
    { id: "parachoque-front", name: "Parachoques delantero", x: 50, y: 72 },
    { id: "calandra", name: "Rejilla / Parrilla frontal", x: 50, y: 60 },
    { id: "faro-izq", name: "Faro izquierdo", x: 25, y: 55 },
    { id: "faro-der", name: "Faro derecho", x: 75, y: 55 },
    { id: "capo-front", name: "Capó delantero", x: 50, y: 42 },
    { id: "parabrisas-front", name: "Parabrisas", x: 50, y: 25 },
  ],
  rear: [
    { id: "parachoque-rear", name: "Parachoques trasero", x: 50, y: 75 },
    { id: "piloto-izq", name: "Piloto trasero izquierdo", x: 22, y: 55 },
    { id: "piloto-der", name: "Piloto trasero derecho", x: 78, y: 55 },
    { id: "porton-rear", name: "Portón / Maletero", x: 50, y: 50 },
    { id: "luneta-rear", name: "Luneta trasera", x: 50, y: 28 },
  ],
};

const mileageOptions = [
  "10.000 km",
  "20.000 km",
  "40.000 km",
  "60.000 km",
  "100.000+ km",
  "No estoy seguro",
];

const popularBrands = [
  "Toyota",
  "Hyundai",
  "Chevrolet",
  "Nissan",
  "Suzuki",
  "Kia",
  "Mazda",
  "Peugeot",
];

const MONTH_NAMES_ES = [
  "Enero",
  "Febrero",
  "Marzo",
  "Abril",
  "Mayo",
  "Junio",
  "Julio",
  "Agosto",
  "Septiembre",
  "Octubre",
  "Noviembre",
  "Diciembre",
];

const WEEKDAY_HEADERS = ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"];

const CATEGORY_ICONS: Record<BookingCategoryKey, typeof Wrench> = {
  MECANICA: Wrench,
  MANTENIMIENTO: ShieldCheck,
  DESABOLLADURA: Hammer,
  PINTURA: Flame,
};

function formatLongDateEs(iso: string): string {
  const [y, m, d] = iso.split("-").map(Number);
  if (!y || !m || !d) return iso;
  const dt = new Date(y, m - 1, d);
  const formatted = dt.toLocaleDateString("es-CL", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
  return formatted.charAt(0).toUpperCase() + formatted.slice(1);
}

function getTodayChileIso(): { iso: string; year: number; month: number } {
  const now = new Date();
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Santiago",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(now);
  const y = Number(parts.find((p) => p.type === "year")?.value || now.getFullYear());
  const m = Number(parts.find((p) => p.type === "month")?.value || now.getMonth() + 1);
  const d = Number(parts.find((p) => p.type === "day")?.value || now.getDate());
  return {
    iso: `${y}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`,
    year: y,
    month: m,
  };
}

function buildGoogleCalendarUrl(booking: {
  bookingCode: string;
  serviceName: string;
  dateIso: string;
  timeSlot: string;
  brandModel: string | null;
  plateNumber: string;
}) {
  const [y, m, d] = booking.dateIso.split("-").map(Number);
  const [hh, mm] = booking.timeSlot.split(":").map(Number);
  const pad = (n: number) => String(n).padStart(2, "0");
  const startStr = `${y}${pad(m)}${pad(d)}T${pad(hh)}${pad(mm)}00`;
  const endHour = hh + 1;
  const endStr = `${y}${pad(m)}${pad(d)}T${pad(endHour)}${pad(mm)}00`;

  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: `Cita QM Taller (${booking.bookingCode}) - ${booking.serviceName}`,
    dates: `${startStr}/${endStr}`,
    details: `Reserva confirmada en Quality Maule SpA.\nCódigo: ${booking.bookingCode}\nServicio: ${booking.serviceName}\nVehículo: ${booking.brandModel || ""} (${booking.plateNumber})\nContacto taller: +56 9 6393 6698`,
    location: "Quality Maule SpA, Calle 9 Norte 1020, Talca, Región del Maule",
    ctz: "America/Santiago",
  });
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

export function BookingSection() {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [stepDir, setStepDir] = useState(1);

  // Services catalog from Supabase
  const [services, setServices] = useState<CatalogService[]>([]);
  const [isLoadingServices, setIsLoadingServices] = useState(true);
  const [activeCategory, setActiveCategory] = useState<BookingCategoryKey>("MECANICA");
  const [selectedServiceId, setSelectedServiceId] = useState<string>("");

  // Contextual Step 1 inputs
  const [selectedMileage, setSelectedMileage] = useState("20.000 km");
  const [currentView, setCurrentView] = useState<CarView>("left");
  const [selectedParts, setSelectedParts] = useState<string[]>([]);
  const [showWireframe, setShowWireframe] = useState(false);
  const [notes, setNotes] = useState("");

  // Step 2: Vehicle details
  const [make, setMake] = useState("");
  const [model, setModel] = useState("");
  const [year, setYear] = useState("");
  const [plate, setPlate] = useState("");
  const [color, setColor] = useState("");
  const [paintCode, setPaintCode] = useState("");
  const [stepError, setStepError] = useState<string | null>(null);

  // Step 3: Interactive Calendar + Day View + Contact
  const [todayIso, setTodayIso] = useState("2026-12-01");
  const [calYear, setCalYear] = useState(2026);
  const [calMonth, setCalMonth] = useState(12); // 1-12
  const [monthDir, setMonthDir] = useState(1);
  const [monthAvailability, setMonthAvailability] = useState<
    Record<string, DayAvailabilitySummary>
  >({});
  const [isLoadingMonth, setIsLoadingMonth] = useState(false);

  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [daySlots, setDaySlots] = useState<{ time: string; available: boolean }[]>([]);
  const [isLoadingSlots, setIsLoadingSlots] = useState(false);
  const [selectedTime, setSelectedTime] = useState<string>("");
  const dayViewRef = useRef<HTMLDivElement>(null);

  const [clientName, setClientName] = useState("");
  const [clientPhone, setClientPhone] = useState("");
  const [clientEmail, setClientEmail] = useState("");
  const [contactMethod, setContactMethod] = useState<"whatsapp" | "llamada" | "correo">(
    "whatsapp"
  );

  // Submit & Confirmation Ticket
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [confirmedBooking, setConfirmedBooking] = useState<{
    id: string;
    bookingCode: string;
    serviceName: string;
    category: string;
    estimatedPrice: number | null;
    estimatedDuration: string | null;
    dateIso: string;
    timeSlot: string;
    brandModel: string | null;
    plateNumber: string;
    clientName: string;
    contactMethod: string;
  } | null>(null);

  // Initialize Chile today date on client (safe for Next.js 16 prerender)
  useEffect(() => {
    const today = getTodayChileIso();
    setTodayIso(today.iso);
    setCalYear(today.year);
    setCalMonth(today.month);
  }, []);

  // Load services catalog from Supabase
  useEffect(() => {
    let mounted = true;
    async function load() {
      setIsLoadingServices(true);
      const res = await getBookingServices();
      if (!mounted) return;
      if (res.success && res.data.length > 0) {
        setServices(res.data);
        const firstInCat = res.data.find((s) => s.category === "MECANICA") || res.data[0];
        if (firstInCat) {
          setSelectedServiceId(firstInCat.id);
        }
      }
      setIsLoadingServices(false);
    }
    load();
    return () => {
      mounted = false;
    };
  }, []);

  const categoryServices = useMemo(() => {
    return services.filter((s) => {
      if (s.category === activeCategory) return true;
      // Compatibility with legacy categories if any exist
      if (activeCategory === "DESABOLLADURA" && s.category === "DESABOLLADURA_PINTURA") return true;
      if (activeCategory === "PINTURA" && s.category === "DETAILING") return true;
      if (activeCategory === "MECANICA" && s.category === "DIAGNOSTICO") return true;
      return false;
    });
  }, [services, activeCategory]);

  const selectedService = useMemo(
    () => services.find((s) => s.id === selectedServiceId) || categoryServices[0] || null,
    [services, selectedServiceId, categoryServices]
  );

  const currentDivisionGroup = getDivisionGroup(selectedService?.category || activeCategory);

  // Fetch month availability whenever user is on Step 3 or changes month/division
  const fetchMonthData = useCallback(async () => {
    setIsLoadingMonth(true);
    const res = await getMonthAvailability(calYear, calMonth, currentDivisionGroup);
    if (res.success) {
      setMonthAvailability(res.data);
    }
    setIsLoadingMonth(false);
  }, [calYear, calMonth, currentDivisionGroup]);

  useEffect(() => {
    if (step === 3) {
      fetchMonthData();
    }
  }, [step, fetchMonthData]);

  // Fetch live day slots whenever a day is clicked
  const handleSelectDay = async (iso: string) => {
    setSelectedDate(iso);
    setSelectedTime("");
    setSubmitError(null);
    setIsLoadingSlots(true);

    // On mobile/tablet, smoothly bring the Day View panel into focus
    if (typeof window !== "undefined" && window.innerWidth < 1024) {
      setTimeout(() => {
        dayViewRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
      }, 100);
    }

    const res = await getDaySlots(iso, currentDivisionGroup);
    setDaySlots(res.slots);
    const firstAvailable = res.slots.find((s) => s.available);
    if (firstAvailable) {
      setSelectedTime(firstAvailable.time);
    }
    setIsLoadingSlots(false);
  };

  const handleCategoryChange = (cat: BookingCategoryKey) => {
    setActiveCategory(cat);
    const firstMatch = services.find((s) => s.category === cat);
    if (firstMatch) setSelectedServiceId(firstMatch.id);
    if (cat === "DESABOLLADURA" || cat === "PINTURA") {
      setShowWireframe(true);
    } else {
      setShowWireframe(false);
    }
  };

  const togglePart = (partName: string) => {
    setSelectedParts((prev) =>
      prev.includes(partName) ? prev.filter((p) => p !== partName) : [...prev, partName]
    );
  };

  const goToStep = (next: 1 | 2 | 3) => {
    setStepError(null);
    if (next === 2 && !selectedService) {
      setStepError("Por favor selecciona un servicio antes de continuar.");
      return;
    }
    if (next === 3) {
      if (!make.trim() || !model.trim() || !plate.trim()) {
        setStepError("Completa la Marca, Modelo y Patente de tu vehículo para continuar.");
        return;
      }
    }
    setStepDir(next > step ? 1 : -1);
    setStep(next);
  };

  const handlePrevMonth = () => {
    const today = getTodayChileIso();
    // Prevent navigating before current month
    if (calYear < today.year || (calYear === today.year && calMonth <= today.month)) return;
    setMonthDir(-1);
    if (calMonth === 1) {
      setCalMonth(12);
      setCalYear((y) => y - 1);
    } else {
      setCalMonth((m) => m - 1);
    }
  };

  const handleNextMonth = () => {
    setMonthDir(1);
    if (calMonth === 12) {
      setCalMonth(1);
      setCalYear((y) => y + 1);
    } else {
      setCalMonth((m) => m + 1);
    }
  };

  // Build calendar cells for current calYear/calMonth (Monday = first column)
  const calendarCells = useMemo(() => {
    const firstDay = new Date(calYear, calMonth - 1, 1);
    const daysInMonth = new Date(calYear, calMonth, 0).getDate();
    // Convert JS getDay (0=Sun..6=Sat) to Mon-first index (0=Mon..6=Sun)
    const startOffset = (firstDay.getDay() + 6) % 7;

    const cells: Array<{
      day: number | null;
      iso: string | null;
      isPast: boolean;
      isSunday: boolean;
      isToday: boolean;
    }> = [];

    for (let i = 0; i < startOffset; i++) {
      cells.push({ day: null, iso: null, isPast: true, isSunday: false, isToday: false });
    }

    for (let d = 1; d <= daysInMonth; d++) {
      const iso = `${calYear}-${String(calMonth).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
      const dow = new Date(calYear, calMonth - 1, d).getDay();
      cells.push({
        day: d,
        iso,
        isPast: iso < todayIso,
        isSunday: dow === 0,
        isToday: iso === todayIso,
      });
    }

    return cells;
  }, [calYear, calMonth, todayIso]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);

    if (!selectedService) {
      setSubmitError("Selecciona un servicio en el paso 1.");
      return;
    }
    if (!selectedDate) {
      setSubmitError("Selecciona un día disponible en el calendario.");
      return;
    }
    if (!selectedTime) {
      setSubmitError("Selecciona una hora disponible para ese día.");
      return;
    }
    if (!clientName.trim() || !clientPhone.trim()) {
      setSubmitError("Ingresa tu nombre y teléfono WhatsApp.");
      return;
    }

    setIsSubmitting(true);
    const res = await createBooking({
      serviceId: selectedService.id,
      dateIso: selectedDate,
      timeSlot: selectedTime,
      clientName,
      clientPhone,
      clientEmail,
      contactMethod,
      make,
      model,
      year,
      plateNumber: plate,
      color,
      paintCode: currentDivisionGroup === "CARROCERIA" ? paintCode : undefined,
      mileage: currentDivisionGroup === "MECANICA" ? selectedMileage : undefined,
      selectedParts: currentDivisionGroup === "CARROCERIA" ? selectedParts : undefined,
      notes,
    });
    setIsSubmitting(false);

    if (res.success && res.data) {
      setConfirmedBooking(res.data);
    } else {
      setSubmitError(res.error || "No se pudo confirmar la reserva.");
      // Refresh slots in case someone just booked it
      if (selectedDate) handleSelectDay(selectedDate);
    }
  };

  const resetWizard = () => {
    setConfirmedBooking(null);
    setStep(1);
    setSelectedDate(null);
    setSelectedTime("");
    setNotes("");
    setSubmitError(null);
    setStepError(null);
  };

  const isBodyworkCategory =
    activeCategory === "DESABOLLADURA" || activeCategory === "PINTURA";

  return (
    <section
      id="booking"
      className="pt-24 sm:pt-32 pb-20 bg-white dark:bg-[#090d12] transition-colors"
    >
      <div className="max-w-[1200px] mx-auto px-4 sm:px-8">
        {/* Section Head */}
        <ScrollReveal>
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
            <div>
              <span className="text-xs font-black tracking-[0.18em] uppercase text-[#009fe3] block mb-3">
                05 RESERVA EN EL TALLER
              </span>
              <h2 className="text-4xl sm:text-6xl lg:text-[72px] font-black tracking-[-0.035em] text-[#0f172a] dark:text-[#f8fafc] leading-[0.95]">
                Agenda tu hora
              </h2>
            </div>
            <p className="text-sm sm:text-base text-[#334155] dark:text-[#94a3b8] font-semibold max-w-md leading-relaxed">
              Elige el servicio, consulta el precio referencial y duración estimada, y selecciona tu día y hora disponible en tiempo real en Calle 9 Norte #1020, Talca.
            </p>
          </div>
        </ScrollReveal>

        {/* Wizard Container (Temporarily Coming Soon) */}
        <ScrollReveal delay={0.12} scale={0.985}>
          <div className="relative rounded-[22px] sm:rounded-[26px] bg-white dark:bg-[#101620] border border-slate-200 dark:border-[#1e293b] shadow-xl shadow-slate-900/5 overflow-hidden">
            {/* Coming Soon Overlay */}
            <div className="absolute inset-0 z-10 flex items-center justify-center p-6 sm:p-10 bg-white/70 dark:bg-[#090d12]/75 backdrop-blur-[3px]">
              <div className="max-w-lg w-full text-center rounded-2xl bg-white/95 dark:bg-[#101620]/95 border border-slate-200 dark:border-slate-800 p-6 sm:p-8 shadow-2xl shadow-slate-900/10">
                <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#009fe3]/10 text-[#009fe3] text-xs font-black tracking-[0.14em] uppercase mb-4">
                  <Clock className="w-3.5 h-3.5" />
                  Próximamente
                </span>
                <h3 className="text-2xl sm:text-3xl font-black tracking-tight text-[#0f172a] dark:text-[#f8fafc] mb-3">
                  Función disponible próximamente
                </h3>
                <p className="text-sm sm:text-base text-[#475569] dark:text-[#94a3b8] font-medium leading-relaxed mb-6">
                  Estamos terminando de implementar nuestra agenda online en el taller. Mientras tanto, puedes coordinar tu hora directamente con nosotros por WhatsApp o teléfono.
                </p>
                <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
                  <a
                    href="https://wa.me/56963936698?text=Hola%20Quality%20Maule,%20quisiera%20consultar%20por%20una%20hora%20para%20mi%20veh%C3%ADculo"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2 h-11 px-6 rounded-full bg-[#009fe3] hover:bg-[#0088c6] text-white text-sm font-bold shadow-lg shadow-[#009fe3]/30 transition-all active:scale-95"
                  >
                    <MessageCircle className="w-4 h-4" />
                    Coordinar por WhatsApp
                  </a>
                  <a
                    href="tel:+56963936698"
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2 h-11 px-5 rounded-full border border-slate-300 dark:border-slate-700 text-[#0f172a] dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 text-sm font-bold transition-colors"
                  >
                    <Phone className="w-4 h-4" />
                    +56 9 6393 6698
                  </a>
                </div>
              </div>
            </div>

            <div aria-hidden="true" className="opacity-25 blur-[2px] pointer-events-none select-none max-h-[420px] overflow-hidden p-4 sm:p-10 lg:p-12">
            {/* Animated 3-Step Header Progress */}
            {!confirmedBooking && (
              <div className="mb-10">
                <div className="grid grid-cols-3 text-[11px] sm:text-xs font-bold uppercase tracking-wider pb-4">
                  {[
                    { num: 1 as const, label: "1. Servicio" },
                    { num: 2 as const, label: "2. Tu vehículo" },
                    { num: 3 as const, label: "3. Fecha y hora" },
                  ].map((s, idx) => {
                    const isActive = step === s.num;
                    const isCompleted = step > s.num;
                    return (
                      <button
                        key={s.num}
                        type="button"
                        onClick={() => {
                          if (s.num < step) goToStep(s.num);
                        }}
                        className={`flex items-center gap-2 transition-colors ${
                          idx === 0
                            ? "justify-start"
                            : idx === 1
                            ? "justify-center"
                            : "justify-end"
                        } ${
                          isActive
                            ? "text-[#009fe3]"
                            : isCompleted
                            ? "text-[#009fe3]/80 cursor-pointer hover:text-[#009fe3]"
                            : "text-[#94a3b8] cursor-default"
                        }`}
                      >
                        <span
                          className={`w-6 h-6 rounded-full text-[11px] font-black flex items-center justify-center transition-all ${
                            isActive
                              ? "bg-[#009fe3] text-white shadow-md shadow-[#009fe3]/30"
                              : isCompleted
                              ? "bg-[#009fe3]/15 text-[#009fe3]"
                              : "bg-slate-100 dark:bg-slate-800 text-slate-400"
                          }`}
                        >
                          {isCompleted ? <Check className="w-3.5 h-3.5" /> : s.num}
                        </span>
                        <span className="hidden sm:inline">{s.label.replace(/^\d+\.\s/, "")}</span>
                        <span className="sm:hidden">{s.label.split(" ")[1]}</span>
                      </button>
                    );
                  })}
                </div>
                {/* Smooth animated progress bar */}
                <div className="h-1.5 w-full rounded-full bg-slate-100 dark:bg-slate-800/80 overflow-hidden">
                  <motion.div
                    className="h-full bg-gradient-to-r from-[#009fe3] to-[#38bdf8] rounded-full"
                    initial={false}
                    animate={{ width: `${(step / 3) * 100}%` }}
                    transition={{ type: "spring", stiffness: 260, damping: 28 }}
                  />
                </div>
              </div>
            )}

            {/* Step Validation Error Banner */}
            <AnimatePresence>
              {stepError && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="mb-6 flex items-center gap-2.5 px-4 py-3 rounded-2xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 text-amber-800 dark:text-amber-300 text-xs font-semibold"
                >
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{stepError}</span>
                </motion.div>
              )}
            </AnimatePresence>

            <AnimatePresence mode="wait" custom={stepDir}>
              {/* ==================== STEP 1: CATEGORY & SERVICE CATALOG ==================== */}
              {step === 1 && !confirmedBooking && (
                <motion.div
                  key="step-1"
                  initial={{ opacity: 0, x: stepDir * 28 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: stepDir * -28 }}
                  transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
                  className="space-y-8"
                >
                  <div>
                    <h3 className="text-2xl sm:text-3xl font-black text-[#0f172a] dark:text-[#f8fafc] mb-1.5 tracking-tight">
                      ¿Qué servicio necesita tu vehículo?
                    </h3>
                    <p className="text-xs sm:text-sm text-[#64748b] dark:text-[#94a3b8]">
                      Selecciona un área del taller para ver los servicios más solicitados, precio referencial y duración estimada.
                    </p>
                  </div>

                  {/* 4-Category Animated Pill Bar */}
                  <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 p-1.5 sm:p-2 rounded-2xl bg-slate-100/90 dark:bg-[#161e2c] border border-slate-200 dark:border-slate-800">
                    {BOOKING_CATEGORIES.map((cat) => {
                      const isActive = activeCategory === cat.key;
                      const Icon = CATEGORY_ICONS[cat.key];
                      return (
                        <button
                          key={cat.key}
                          type="button"
                          onClick={() => handleCategoryChange(cat.key)}
                          className={`relative px-2.5 sm:px-4 py-3 sm:py-3.5 rounded-xl text-[12px] sm:text-sm font-black tracking-wide transition-colors flex items-center justify-center gap-1.5 sm:gap-2 ${
                            isActive
                              ? "text-white"
                              : "text-[#475569] dark:text-[#94a3b8] hover:text-[#0f172a] dark:hover:text-white"
                          }`}
                        >
                          {isActive && (
                            <motion.div
                              layoutId="bookingCategoryPill"
                              className="absolute inset-0 rounded-xl bg-[#009fe3] shadow-lg shadow-[#009fe3]/30"
                              transition={{ type: "spring", stiffness: 380, damping: 30 }}
                            />
                          )}
                          <Icon className="w-4 h-4 relative z-10 shrink-0" />
                          <span className="relative z-10">{cat.label}</span>
                        </button>
                      );
                    })}
                  </div>

                  {/* Services Cards Grid (Loaded from Supabase) */}
                  <AnimatePresence mode="wait">
                    {isLoadingServices ? (
                      <motion.div
                        key="services-skeleton"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="grid grid-cols-1 md:grid-cols-2 gap-4"
                      >
                        {Array.from({ length: 4 }).map((_, i) => (
                          <div
                            key={i}
                            className="h-36 rounded-[20px] skeleton-shimmer border border-slate-200 dark:border-slate-800"
                          />
                        ))}
                      </motion.div>
                    ) : (
                      <motion.div
                        key={activeCategory}
                        initial={{ opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -12 }}
                        transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                        className="grid grid-cols-1 md:grid-cols-2 gap-4"
                      >
                        {categoryServices.map((svc, idx) => {
                          const isSelected = selectedService?.id === svc.id;
                          return (
                            <motion.button
                              key={svc.id}
                              type="button"
                              initial={{ opacity: 0, y: 12 }}
                              animate={{ opacity: 1, y: 0 }}
                              transition={{ delay: idx * 0.05, duration: 0.3 }}
                              whileHover={{ y: -2 }}
                              whileTap={{ scale: 0.99 }}
                              onClick={() => setSelectedServiceId(svc.id)}
                              className={`p-5 rounded-[20px] text-left border-2 transition-all flex flex-col justify-between gap-4 ${
                                isSelected
                                  ? "bg-[#009fe3]/[0.06] dark:bg-[#009fe3]/10 border-[#009fe3] shadow-lg shadow-[#009fe3]/10"
                                  : "bg-slate-50/70 dark:bg-[#161e2c]/60 border-slate-200 dark:border-slate-800 hover:border-[#009fe3]/50"
                              }`}
                            >
                              <div className="flex items-start justify-between gap-3">
                                <div className="space-y-1.5">
                                  <h4 className="text-base font-black text-[#0f172a] dark:text-[#f8fafc] leading-snug">
                                    {svc.name}
                                  </h4>
                                  <p className="text-xs text-[#475569] dark:text-[#94a3b8] leading-relaxed">
                                    {svc.description}
                                  </p>
                                </div>
                                <div
                                  className={`w-6 h-6 rounded-full border-2 flex items-center justify-center shrink-0 transition-all mt-0.5 ${
                                    isSelected
                                      ? "bg-[#009fe3] border-[#009fe3] text-white scale-110"
                                      : "border-slate-300 dark:border-slate-600"
                                  }`}
                                >
                                  {isSelected && <Check className="w-3.5 h-3.5" />}
                                </div>
                              </div>

                              {/* Price & Duration Meta Pills */}
                              <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-slate-200/80 dark:border-slate-800">
                                <span
                                  className={`text-xs font-black px-3 py-1 rounded-full ${
                                    isSelected
                                      ? "bg-[#009fe3] text-white"
                                      : "bg-white dark:bg-[#101620] text-[#0f172a] dark:text-white border border-slate-200 dark:border-slate-700"
                                  }`}
                                >
                                  {formatCLP(svc.priceFrom)}
                                </span>

                                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#475569] dark:text-[#94a3b8]">
                                  <Clock className="w-3.5 h-3.5 text-[#009fe3]" />
                                  <span>{svc.durationLabel || `${svc.durationMin} min`}</span>
                                </span>
                              </div>
                            </motion.button>
                          );
                        })}

                        {categoryServices.length === 0 && (
                          <div className="md:col-span-2 p-8 rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 text-center text-xs text-slate-500">
                            No hay servicios activos en esta categoría todavía. Puedes agregarlos desde el Panel de Administración.
                          </div>
                        )}
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {/* Contextual Extra: Kilometraje for Mecánica / Mantenimiento */}
                  {!isBodyworkCategory && (
                    <div className="pt-5 border-t border-slate-200 dark:border-slate-800 space-y-3">
                      <label className="block text-xs font-bold uppercase tracking-wider text-[#475569] dark:text-[#94a3b8]">
                        Kilometraje aproximado del vehículo (Opcional)
                      </label>
                      <div className="flex flex-wrap gap-2">
                        {mileageOptions.map((mil) => {
                          const isSelected = selectedMileage === mil;
                          return (
                            <button
                              key={mil}
                              type="button"
                              onClick={() => setSelectedMileage(mil)}
                              className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition-all ${
                                isSelected
                                  ? "bg-[#2d3139] dark:bg-[#009fe3] border-transparent text-white shadow-sm"
                                  : "bg-white dark:bg-[#161e2c] border-slate-200 dark:border-slate-800 text-[#334155] dark:text-[#94a3b8] hover:border-[#009fe3]"
                              }`}
                            >
                              {mil}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* Contextual Extra: 2D Vehicle Wireframe for Desabolladura / Pintura */}
                  {isBodyworkCategory && (
                    <div className="pt-5 border-t border-slate-200 dark:border-slate-800 space-y-4">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <h4 className="text-sm font-black text-[#0f172a] dark:text-[#f8fafc] flex items-center gap-2">
                            <Car className="w-4 h-4 text-[#009fe3]" />
                            <span>Marca las zonas afectadas en el vehículo (Opcional)</span>
                          </h4>
                          <p className="text-xs text-[#64748b] dark:text-[#94a3b8]">
                            Ayuda al maestro pintor a preparar tu recepción más rápido.
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => setShowWireframe((v) => !v)}
                          className="text-xs font-bold text-[#009fe3] hover:underline"
                        >
                          {showWireframe ? "Ocultar esquema 2D" : "Mostrar esquema 2D"}
                        </button>
                      </div>

                      <AnimatePresence>
                        {showWireframe && (
                          <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: "auto" }}
                            exit={{ opacity: 0, height: 0 }}
                            className="space-y-4 overflow-hidden"
                          >
                            <div className="flex flex-wrap items-center justify-between gap-3">
                              {/* View tabs */}
                              <div className="flex items-center gap-1.5 p-1 rounded-full bg-slate-100 dark:bg-[#161e2c] border border-slate-200 dark:border-slate-800 w-fit overflow-x-auto">
                                {[
                                  { id: "left", label: "Izquierda" },
                                  { id: "right", label: "Derecha" },
                                  { id: "top", label: "Arriba" },
                                  { id: "front", label: "Delante" },
                                  { id: "rear", label: "Detrás" },
                                ].map((v) => (
                                  <button
                                    key={v.id}
                                    type="button"
                                    onClick={() => setCurrentView(v.id as CarView)}
                                    className={`px-3.5 py-1 rounded-full text-xs font-bold transition-all ${
                                      currentView === v.id
                                        ? "bg-[#009fe3] text-white shadow-sm"
                                        : "text-[#64748b] dark:text-[#94a3b8] hover:text-[#0f172a] dark:hover:text-white"
                                    }`}
                                  >
                                    {v.label}
                                  </button>
                                ))}
                              </div>

                              {/* Quick Chips */}
                              <div className="flex flex-wrap gap-2">
                                {["Toda la carrocería", "Las 4 llantas"].map((quick) => (
                                  <button
                                    key={quick}
                                    type="button"
                                    onClick={() => togglePart(quick)}
                                    className={`px-3 py-1 rounded-full text-xs font-semibold border transition-all ${
                                      selectedParts.includes(quick)
                                        ? "bg-[#009fe3] border-[#009fe3] text-white"
                                        : "bg-white dark:bg-[#161e2c] border-slate-300 dark:border-slate-700 text-[#2d3139] dark:text-[#f8fafc] hover:border-[#009fe3]"
                                    }`}
                                  >
                                    {quick}
                                  </button>
                                ))}
                              </div>
                            </div>

                            {/* SVG Canvas */}
                            <div className="relative w-full aspect-[2/1] sm:aspect-[2.5/1] rounded-[20px] bg-slate-50 dark:bg-[#090d12] border-2 border-slate-200 dark:border-[#1e293b] flex items-center justify-center overflow-hidden p-6 shadow-inner">
                              <svg
                                viewBox="0 0 800 350"
                                className="w-full h-full text-slate-400 dark:text-slate-600 stroke-current fill-none stroke-[2.5]"
                              >
                                {currentView === "left" && (
                                  <path d="M 80,240 L 150,240 A 50,50 0 0,1 250,240 L 530,240 A 50,50 0 0,1 630,240 L 720,240 C 740,240 750,220 740,190 L 710,170 C 690,140 650,110 520,105 L 340,105 C 260,110 200,140 160,170 L 90,185 C 70,190 60,210 70,230 Z" />
                                )}
                                {currentView === "right" && (
                                  <path d="M 720,240 L 650,240 A 50,50 0 0,0 550,240 L 270,240 A 50,50 0 0,0 170,240 L 80,240 C 60,240 50,220 60,190 L 90,170 C 110,140 150,110 280,105 L 460,105 C 540,110 600,140 640,170 L 710,185 C 730,190 740,210 730,230 Z" />
                                )}
                                {currentView === "top" && (
                                  <path d="M 280,60 C 350,50 450,50 520,60 C 560,90 570,180 570,240 C 570,300 550,320 520,330 C 450,340 350,340 280,330 C 250,320 230,300 230,240 C 230,180 240,90 280,60 Z" />
                                )}
                                {currentView === "front" && (
                                  <path d="M 220,260 L 580,260 C 610,260 620,240 610,200 L 580,140 C 550,90 480,80 400,80 C 320,80 250,90 220,140 L 190,200 C 180,240 190,260 220,260 Z" />
                                )}
                                {currentView === "rear" && (
                                  <path d="M 200,260 L 600,260 C 620,260 630,240 620,190 L 580,130 C 550,85 480,80 400,80 C 320,80 250,85 220,130 L 180,190 C 170,240 180,260 200,260 Z" />
                                )}
                              </svg>

                              {carHotspots[currentView].map((spot) => {
                                const isSelected = selectedParts.includes(spot.name);
                                return (
                                  <button
                                    key={spot.id}
                                    type="button"
                                    onClick={() => togglePart(spot.name)}
                                    style={{ left: `${spot.x}%`, top: `${spot.y}%` }}
                                    className={`absolute -translate-x-1/2 -translate-y-1/2 group flex items-center justify-center transition-all ${
                                      isSelected ? "z-20 scale-110" : "z-10"
                                    }`}
                                  >
                                    <span
                                      className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all shadow-md ${
                                        isSelected
                                          ? "bg-[#009fe3] border-white text-white shadow-[#009fe3]/50"
                                          : "bg-white dark:bg-[#161e2c] border-slate-400 dark:border-[#334155] text-slate-600 hover:border-[#009fe3] hover:text-[#009fe3]"
                                      }`}
                                    >
                                      {isSelected ? (
                                        <Check className="w-3.5 h-3.5" />
                                      ) : (
                                        <span className="w-1.5 h-1.5 rounded-full bg-current" />
                                      )}
                                    </span>
                                    <span className="absolute bottom-full mb-1.5 hidden group-hover:block whitespace-nowrap text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-[#0f172a] text-white shadow-xl pointer-events-none">
                                      {spot.name}
                                    </span>
                                  </button>
                                );
                              })}
                            </div>

                            {selectedParts.length > 0 && (
                              <div className="flex flex-wrap gap-1.5">
                                {selectedParts.map((part) => (
                                  <span
                                    key={part}
                                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#009fe3] dark:text-[#38bdf8] px-3 py-1 rounded-full bg-[#e0f2fe] dark:bg-[#009fe3]/15 border border-[#009fe3]/30"
                                  >
                                    <span>{part}</span>
                                    <button
                                      type="button"
                                      onClick={() => togglePart(part)}
                                      className="hover:text-red-500"
                                    >
                                      <X className="w-3.5 h-3.5" />
                                    </button>
                                  </span>
                                ))}
                              </div>
                            )}
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  )}

                  {/* Notes */}
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-[#64748b] dark:text-[#94a3b8] mb-2">
                      ¿Algún comentario o síntoma adicional? (Opcional)
                    </label>
                    <textarea
                      rows={2}
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder={
                        !isBodyworkCategory
                          ? "Ej: Ruido al frenar, luz de check engine encendida, aceite preferido..."
                          : "Ej: Abolladura en puerta trasera derecha, rayón profundo en parachoques..."
                      }
                      className="w-full px-4 py-3 rounded-[14px] bg-white dark:bg-[#161e2c] border border-slate-300 dark:border-slate-700 text-[#0f172a] dark:text-[#f8fafc] text-sm focus:outline-none focus:border-[#009fe3]"
                    />
                  </div>

                  {/* Step 1 Footer Bar with Live Selection Preview */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-5 border-t border-slate-200 dark:border-slate-800">
                    {selectedService ? (
                      <div className="text-xs">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                          SELECCIONADO
                        </span>
                        <span className="font-black text-[#0f172a] dark:text-white text-sm">
                          {selectedService.name}
                        </span>
                        <span className="text-[#009fe3] font-bold ml-2">
                          {formatCLP(selectedService.priceFrom)} ·{" "}
                          {selectedService.durationLabel || `${selectedService.durationMin} min`}
                        </span>
                      </div>
                    ) : (
                      <div />
                    )}

                    <button
                      type="button"
                      onClick={() => goToStep(2)}
                      className="h-12 px-8 rounded-full font-bold text-xs uppercase tracking-wider text-white bg-[#009fe3] hover:bg-[#0088c6] shadow-lg shadow-[#009fe3]/25 transition-all flex items-center justify-center gap-2 active:scale-95 shrink-0"
                    >
                      <span>Continuar a tu vehículo</span>
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </motion.div>
              )}

              {/* ==================== STEP 2: VEHICLE DETAILS ==================== */}
              {step === 2 && !confirmedBooking && (
                <motion.div
                  key="step-2"
                  initial={{ opacity: 0, x: stepDir * 28 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: stepDir * -28 }}
                  transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
                  className="space-y-8"
                >
                  <div>
                    <h3 className="text-2xl sm:text-3xl font-black text-[#0f172a] dark:text-[#f8fafc] mb-1.5 tracking-tight">
                      Datos de tu vehículo
                    </h3>
                    <p className="text-xs sm:text-sm text-[#64748b] dark:text-[#94a3b8]">
                      Con estos datos preparamos el box, elevador o cabina adecuada para recibirte sin esperas.
                    </p>
                  </div>

                  {/* Quick Brand Chips */}
                  <div>
                    <span className="block text-[11px] font-bold uppercase tracking-wider text-[#64748b] dark:text-[#94a3b8] mb-2">
                      Marcas frecuentes (clic rápido):
                    </span>
                    <div className="flex flex-wrap gap-2">
                      {popularBrands.map((brand) => (
                        <button
                          key={brand}
                          type="button"
                          onClick={() => setMake(brand)}
                          className={`px-3.5 py-1.5 rounded-full text-xs font-bold border transition-all ${
                            make.toLowerCase() === brand.toLowerCase()
                              ? "bg-[#009fe3] border-[#009fe3] text-white shadow-sm"
                              : "bg-slate-50 dark:bg-[#161e2c] border-slate-200 dark:border-slate-800 text-[#334155] dark:text-[#94a3b8] hover:border-[#009fe3]"
                          }`}
                        >
                          {brand}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-[#475569] dark:text-[#94a3b8] mb-1.5">
                        Marca *
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="Ej: Toyota, Hyundai, Chevrolet..."
                        value={make}
                        onChange={(e) => setMake(e.target.value)}
                        className="w-full h-11 px-4 rounded-[12px] bg-white dark:bg-[#161e2c] border border-slate-300 dark:border-slate-700 text-[#0f172a] dark:text-[#f8fafc] text-sm focus:outline-none focus:border-[#009fe3]"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-[#475569] dark:text-[#94a3b8] mb-1.5">
                        Modelo *
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="Ej: Hilux, Tucson, Tracker..."
                        value={model}
                        onChange={(e) => setModel(e.target.value)}
                        className="w-full h-11 px-4 rounded-[12px] bg-white dark:bg-[#161e2c] border border-slate-300 dark:border-slate-700 text-[#0f172a] dark:text-[#f8fafc] text-sm focus:outline-none focus:border-[#009fe3]"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-[#475569] dark:text-[#94a3b8] mb-1.5">
                        Patente (Chilena) *
                      </label>
                      <input
                        type="text"
                        required
                        maxLength={8}
                        placeholder="ABCD12 o AB1234"
                        value={plate}
                        onChange={(e) => setPlate(e.target.value.toUpperCase())}
                        className="w-full h-11 px-4 rounded-[12px] bg-white dark:bg-[#161e2c] border border-slate-300 dark:border-slate-700 text-[#009fe3] font-mono font-black tracking-widest text-sm focus:outline-none focus:border-[#009fe3]"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-[#475569] dark:text-[#94a3b8] mb-1.5">
                        Año (Opcional)
                      </label>
                      <input
                        type="text"
                        maxLength={4}
                        placeholder="Ej: 2022"
                        value={year}
                        onChange={(e) => setYear(e.target.value)}
                        className="w-full h-11 px-4 rounded-[12px] bg-white dark:bg-[#161e2c] border border-slate-300 dark:border-slate-700 text-[#0f172a] dark:text-[#f8fafc] text-sm focus:outline-none focus:border-[#009fe3]"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-[#475569] dark:text-[#94a3b8] mb-1.5">
                        Color (Opcional)
                      </label>
                      <input
                        type="text"
                        placeholder="Ej: Blanco, Gris Plata, Rojo..."
                        value={color}
                        onChange={(e) => setColor(e.target.value)}
                        className="w-full h-11 px-4 rounded-[12px] bg-white dark:bg-[#161e2c] border border-slate-300 dark:border-slate-700 text-[#0f172a] dark:text-[#f8fafc] text-sm focus:outline-none focus:border-[#009fe3]"
                      />
                    </div>

                    {isBodyworkCategory && (
                      <div>
                        <label className="block text-xs font-bold uppercase tracking-wider text-[#475569] dark:text-[#94a3b8] mb-1.5">
                          Código de pintura (Opcional)
                        </label>
                        <input
                          type="text"
                          placeholder="Ej: 46V, 040, NH731P..."
                          value={paintCode}
                          onChange={(e) => setPaintCode(e.target.value)}
                          className="w-full h-11 px-4 rounded-[12px] bg-white dark:bg-[#161e2c] border border-slate-300 dark:border-slate-700 text-[#0f172a] dark:text-[#f8fafc] text-sm focus:outline-none focus:border-[#009fe3]"
                        />
                      </div>
                    )}
                  </div>

                  {/* Step 2 Nav */}
                  <div className="flex items-center justify-between pt-6 border-t border-slate-200 dark:border-slate-800">
                    <button
                      type="button"
                      onClick={() => goToStep(1)}
                      className="inline-flex items-center gap-1.5 text-xs font-bold text-[#64748b] dark:text-[#94a3b8] hover:text-[#0f172a] dark:hover:text-white"
                    >
                      <ChevronLeft className="w-4 h-4" />
                      <span>Volver a servicios</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => goToStep(3)}
                      className="h-12 px-8 rounded-full font-bold text-xs uppercase tracking-wider text-white bg-[#009fe3] hover:bg-[#0088c6] shadow-lg shadow-[#009fe3]/25 transition-all flex items-center gap-2 active:scale-95"
                    >
                      <span>Elegir fecha y hora</span>
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </motion.div>
              )}

              {/* ==================== STEP 3: INTERACTIVE CALENDAR + DAY VIEW + CONTACT ==================== */}
              {step === 3 && !confirmedBooking && (
                <motion.form
                  key="step-3"
                  onSubmit={handleSubmit}
                  initial={{ opacity: 0, x: stepDir * 28 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: stepDir * -28 }}
                  transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
                  className="space-y-8"
                >
                  <div>
                    <h3 className="text-2xl sm:text-3xl font-black text-[#0f172a] dark:text-[#f8fafc] mb-1.5 tracking-tight">
                      Selecciona el día y la hora disponible
                    </h3>
                    <p className="text-xs sm:text-sm text-[#64748b] dark:text-[#94a3b8]">
                      Haz clic en un día del calendario para abrir los bloques horarios en tiempo real para el box de{" "}
                      <strong className="text-[#009fe3]">
                        {currentDivisionGroup === "MECANICA"
                          ? "Mecánica & Mantenimiento"
                          : "Desabolladura & Pintura"}
                      </strong>
                      .
                    </p>
                  </div>

                  {/* Top Grid: Month Calendar (7 cols) + Animated Day View (5 cols) */}
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                    {/* Interactive Month Calendar */}
                    <div className="lg:col-span-7 rounded-[20px] sm:rounded-[22px] bg-slate-50/80 dark:bg-[#161e2c]/70 border border-slate-200 dark:border-slate-800 p-3.5 sm:p-6">
                      {/* Month Header */}
                      <div className="flex items-center justify-between mb-5">
                        <div>
                          <span className="text-[10px] font-black uppercase tracking-widest text-[#009fe3] block">
                            CALENDARIO DE AGENDA
                          </span>
                          <h4 className="text-lg font-black text-[#0f172a] dark:text-white">
                            {MONTH_NAMES_ES[calMonth - 1]} {calYear}
                          </h4>
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={handlePrevMonth}
                            className="w-9 h-9 rounded-full bg-white dark:bg-[#101620] border border-slate-200 dark:border-slate-700 flex items-center justify-center text-[#334155] dark:text-slate-300 hover:border-[#009fe3] hover:text-[#009fe3] transition-colors"
                            aria-label="Mes anterior"
                          >
                            <ChevronLeft className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={handleNextMonth}
                            className="w-9 h-9 rounded-full bg-white dark:bg-[#101620] border border-slate-200 dark:border-slate-700 flex items-center justify-center text-[#334155] dark:text-slate-300 hover:border-[#009fe3] hover:text-[#009fe3] transition-colors"
                            aria-label="Mes siguiente"
                          >
                            <ChevronRight className="w-4 h-4" />
                          </button>
                        </div>
                      </div>

                      {/* Weekday Headers */}
                      <div className="grid grid-cols-7 gap-1.5 text-center mb-2">
                        {WEEKDAY_HEADERS.map((wd, idx) => (
                          <span
                            key={wd}
                            className={`text-[11px] font-bold uppercase tracking-wider py-1 ${
                              idx === 6 ? "text-slate-400" : "text-[#64748b] dark:text-[#94a3b8]"
                            }`}
                          >
                            {wd}
                          </span>
                        ))}
                      </div>

                      {/* Calendar Days Grid with Animated Month Transition */}
                      <AnimatePresence mode="wait">
                        <motion.div
                          key={`${calYear}-${calMonth}`}
                          initial={{ opacity: 0, x: monthDir * 20 }}
                          animate={{ opacity: 1, x: 0 }}
                          exit={{ opacity: 0, x: monthDir * -20 }}
                          transition={{ duration: 0.22 }}
                          className="grid grid-cols-7 gap-1 sm:gap-1.5"
                        >
                          {calendarCells.map((cell, idx) => {
                            if (!cell.day || !cell.iso) {
                              return <div key={`empty-${idx}`} className="aspect-square" />;
                            }

                            const info = monthAvailability[cell.iso];
                            const totalSlots =
                              info?.totalSlots ?? getSlotsForDate(cell.iso).length;
                            const availableCount = info?.availableCount ?? totalSlots;
                            const isFull = totalSlots > 0 && availableCount === 0;
                            const isDisabled = cell.isPast || cell.isSunday || isFull;
                            const isSelected = selectedDate === cell.iso;

                            return (
                              <motion.button
                                key={cell.iso}
                                type="button"
                                disabled={isDisabled}
                                whileHover={!isDisabled ? { scale: 1.06 } : undefined}
                                whileTap={!isDisabled ? { scale: 0.95 } : undefined}
                                onClick={() => handleSelectDay(cell.iso!)}
                                className={`relative aspect-square min-h-[42px] rounded-xl sm:rounded-2xl flex flex-col items-center justify-center text-xs sm:text-sm font-bold border transition-all ${
                                  isSelected
                                    ? "bg-[#009fe3] border-[#009fe3] text-white shadow-lg shadow-[#009fe3]/35"
                                    : isDisabled
                                    ? "bg-transparent border-transparent text-slate-300 dark:text-slate-700 cursor-not-allowed"
                                    : "bg-white dark:bg-[#101620] border-slate-200 dark:border-slate-800 text-[#0f172a] dark:text-[#f8fafc] hover:border-[#009fe3]"
                                }`}
                              >
                                <span className={isFull && !cell.isPast ? "line-through opacity-50" : ""}>
                                  {cell.day}
                                </span>

                                {/* Availability Dot */}
                                {!cell.isPast && !cell.isSunday && (
                                  <span
                                    className={`w-1.5 h-1.5 rounded-full mt-1 ${
                                      isSelected
                                        ? "bg-white"
                                        : isLoadingMonth
                                        ? "bg-slate-300 animate-pulse"
                                        : isFull
                                        ? "bg-red-400"
                                        : availableCount <= 2
                                        ? "bg-amber-400"
                                        : "bg-emerald-500"
                                    }`}
                                  />
                                )}

                                {cell.isToday && !isSelected && (
                                  <span className="absolute top-1 right-1.5 w-1.5 h-1.5 rounded-full bg-[#009fe3]" />
                                )}
                              </motion.button>
                            );
                          })}
                        </motion.div>
                      </AnimatePresence>

                      {/* Calendar Legend */}
                      <div className="flex flex-wrap items-center gap-4 mt-5 pt-4 border-t border-slate-200/80 dark:border-slate-800 text-[11px] font-semibold text-[#64748b] dark:text-[#94a3b8]">
                        <span className="flex items-center gap-1.5">
                          <span className="w-2 h-2 rounded-full bg-emerald-500" />
                          Disponible
                        </span>
                        <span className="flex items-center gap-1.5">
                          <span className="w-2 h-2 rounded-full bg-amber-400" />
                          Últimos cupos
                        </span>
                        <span className="flex items-center gap-1.5">
                          <span className="w-2 h-2 rounded-full bg-red-400" />
                          Completo
                        </span>
                        <span className="ml-auto text-[10px] text-slate-400">
                          Domingos cerrado
                        </span>
                      </div>
                    </div>

                    {/* Animated Day View Panel (Opens when a day is selected) */}
                    <div
                      ref={dayViewRef}
                      className="lg:col-span-5 rounded-[20px] sm:rounded-[22px] bg-white dark:bg-[#161e2c]/70 border-2 border-slate-200 dark:border-slate-800 p-4 sm:p-6 min-h-[280px] sm:min-h-[360px] flex flex-col justify-between scroll-mt-24"
                    >
                      <AnimatePresence mode="wait">
                        {!selectedDate ? (
                          <motion.div
                            key="no-day-selected"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            className="my-auto text-center py-10 space-y-3"
                          >
                            <div className="w-14 h-14 rounded-2xl bg-[#009fe3]/10 text-[#009fe3] flex items-center justify-center mx-auto">
                              <CalendarIcon className="w-7 h-7" />
                            </div>
                            <h4 className="text-base font-black text-[#0f172a] dark:text-white">
                              Elige un día en el calendario
                            </h4>
                            <p className="text-xs text-[#64748b] dark:text-[#94a3b8] max-w-xs mx-auto leading-relaxed">
                              Al tocar cualquier fecha disponible se abrirá la vista del día con todos los horarios libres del taller.
                            </p>
                          </motion.div>
                        ) : (
                          <motion.div
                            key={selectedDate}
                            initial={{ opacity: 0, y: 14, scale: 0.98 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            exit={{ opacity: 0, y: -10 }}
                            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                            className="space-y-5"
                          >
                            {/* Day View Header */}
                            <div className="pb-4 border-b border-slate-200 dark:border-slate-800">
                              <span className="text-[10px] font-black uppercase tracking-widest text-[#009fe3] block mb-1">
                                VISTA DEL DÍA · HORARIOS EN VIVO
                              </span>
                              <h4 className="text-base sm:text-lg font-black text-[#0f172a] dark:text-white leading-snug">
                                {formatLongDateEs(selectedDate)}
                              </h4>
                              <p className="text-xs text-[#64748b] dark:text-[#94a3b8] mt-0.5">
                                {daySlots.filter((s) => s.available).length} horarios disponibles para recepción
                              </p>
                            </div>

                            {/* Slots Grid or Skeletons */}
                            {isLoadingSlots ? (
                              <div className="grid grid-cols-2 gap-2.5">
                                {Array.from({ length: 6 }).map((_, i) => (
                                  <div
                                    key={i}
                                    className="h-12 rounded-xl skeleton-shimmer"
                                  />
                                ))}
                              </div>
                            ) : daySlots.length === 0 ? (
                              <div className="text-center py-8 text-xs text-slate-500">
                                El taller permanece cerrado este día. Elige de lunes a sábado.
                              </div>
                            ) : (
                              <div className="grid grid-cols-2 gap-2.5">
                                {daySlots.map((slot, idx) => {
                                  const isPicked = selectedTime === slot.time;
                                  return (
                                    <motion.button
                                      key={slot.time}
                                      type="button"
                                      disabled={!slot.available}
                                      initial={{ opacity: 0, y: 8 }}
                                      animate={{ opacity: 1, y: 0 }}
                                      transition={{ delay: idx * 0.03 }}
                                      whileTap={slot.available ? { scale: 0.96 } : undefined}
                                      onClick={() => setSelectedTime(slot.time)}
                                      className={`h-12 px-3 rounded-xl border text-xs font-bold flex items-center justify-between transition-all ${
                                        !slot.available
                                          ? "bg-slate-100 dark:bg-slate-900/70 border-slate-200 dark:border-slate-800 text-slate-400 cursor-not-allowed line-through"
                                          : isPicked
                                          ? "bg-[#009fe3] border-[#009fe3] text-white shadow-md shadow-[#009fe3]/30"
                                          : "bg-slate-50 dark:bg-[#101620] border-slate-200 dark:border-slate-700 text-[#0f172a] dark:text-white hover:border-[#009fe3]"
                                      }`}
                                    >
                                      <span className="flex items-center gap-1.5">
                                        <Clock className="w-3.5 h-3.5 opacity-80" />
                                        <span>{slot.time} hrs</span>
                                      </span>
                                      {!slot.available ? (
                                        <span className="text-[10px] font-semibold no-underline text-red-400">
                                          Ocupado
                                        </span>
                                      ) : isPicked ? (
                                        <Check className="w-3.5 h-3.5" />
                                      ) : (
                                        <span className="text-[10px] text-emerald-500 font-bold">
                                          Libre
                                        </span>
                                      )}
                                    </motion.button>
                                  );
                                })}
                              </div>
                            )}

                            {/* Helpful Workshop Note */}
                            <div className="rounded-xl bg-[#009fe3]/5 border border-[#009fe3]/20 p-3 text-[11px] text-[#334155] dark:text-[#cbd5e1] flex items-start gap-2">
                              <Sparkles className="w-4 h-4 text-[#009fe3] shrink-0 mt-0.5" />
                              <span>
                                Horario de recepción en Calle 9 Norte #1020. La evaluación técnica inicial es sin compromiso.
                              </span>
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  </div>

                  {/* Bottom Grid: Contact Form (7 cols) + Summary & Confirm Card (5 cols) */}
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 pt-6 border-t border-slate-200 dark:border-slate-800 items-start">
                    {/* Contact Inputs */}
                    <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-bold uppercase tracking-wider text-[#475569] dark:text-[#94a3b8] mb-1.5">
                          Nombre completo *
                        </label>
                        <input
                          type="text"
                          required
                          placeholder="Tu nombre y apellido"
                          value={clientName}
                          onChange={(e) => setClientName(e.target.value)}
                          className="w-full h-11 px-3.5 rounded-[12px] bg-white dark:bg-[#161e2c] border border-slate-300 dark:border-slate-700 text-[#0f172a] dark:text-[#f8fafc] text-sm focus:outline-none focus:border-[#009fe3]"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold uppercase tracking-wider text-[#475569] dark:text-[#94a3b8] mb-1.5">
                          Teléfono WhatsApp *
                        </label>
                        <input
                          type="tel"
                          required
                          placeholder="+56 9 1234 5678"
                          value={clientPhone}
                          onChange={(e) => setClientPhone(e.target.value)}
                          className="w-full h-11 px-3.5 rounded-[12px] bg-white dark:bg-[#161e2c] border border-slate-300 dark:border-slate-700 text-[#0f172a] dark:text-[#f8fafc] text-sm focus:outline-none focus:border-[#009fe3]"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold uppercase tracking-wider text-[#475569] dark:text-[#94a3b8] mb-1.5">
                          Correo electrónico (Opcional)
                        </label>
                        <input
                          type="email"
                          placeholder="tu@correo.cl"
                          value={clientEmail}
                          onChange={(e) => setClientEmail(e.target.value)}
                          className="w-full h-11 px-3.5 rounded-[12px] bg-white dark:bg-[#161e2c] border border-slate-300 dark:border-slate-700 text-[#0f172a] dark:text-[#f8fafc] text-sm focus:outline-none focus:border-[#009fe3]"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold uppercase tracking-wider text-[#475569] dark:text-[#94a3b8] mb-1.5">
                          ¿Cómo prefieres confirmación?
                        </label>
                        <div className="grid grid-cols-3 gap-1 p-1 h-11 rounded-[12px] bg-slate-100 dark:bg-[#161e2c] border border-slate-200 dark:border-slate-800">
                          {[
                            { id: "whatsapp", label: "WhatsApp" },
                            { id: "llamada", label: "Llamada" },
                            { id: "correo", label: "Correo" },
                          ].map((m) => (
                            <button
                              key={m.id}
                              type="button"
                              onClick={() =>
                                setContactMethod(m.id as "whatsapp" | "llamada" | "correo")
                              }
                              className={`rounded-lg text-[11px] font-bold transition-all ${
                                contactMethod === m.id
                                  ? "bg-[#009fe3] text-white shadow-sm"
                                  : "text-[#64748b] dark:text-[#94a3b8]"
                              }`}
                            >
                              {m.label}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>

                    {/* Sticky Summary & Confirm Card */}
                    <div className="lg:col-span-5 rounded-[20px] bg-slate-50 dark:bg-[#161e2c] border border-slate-200 dark:border-slate-700 p-5 sm:p-6 space-y-4 shadow-sm">
                      <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-700 pb-3">
                        <h4 className="text-sm font-black uppercase tracking-wider text-[#0f172a] dark:text-white">
                          Resumen de tu reserva
                        </h4>
                        <span className="text-[10px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-[#009fe3]/15 text-[#009fe3]">
                          {activeCategory}
                        </span>
                      </div>

                      <div className="space-y-2.5 text-xs">
                        <div className="flex justify-between gap-2">
                          <span className="text-[#64748b] dark:text-[#94a3b8] font-semibold">
                            Servicio:
                          </span>
                          <span className="font-bold text-[#0f172a] dark:text-white text-right">
                            {selectedService?.name}
                          </span>
                        </div>
                        <div className="flex justify-between gap-2">
                          <span className="text-[#64748b] dark:text-[#94a3b8] font-semibold">
                            Valor referencial:
                          </span>
                          <span className="font-black text-[#009fe3]">
                            {formatCLP(selectedService?.priceFrom)}
                          </span>
                        </div>
                        <div className="flex justify-between gap-2">
                          <span className="text-[#64748b] dark:text-[#94a3b8] font-semibold">
                            Tiempo estimado:
                          </span>
                          <span className="font-bold text-[#0f172a] dark:text-white">
                            {selectedService?.durationLabel ||
                              `${selectedService?.durationMin || 60} min`}
                          </span>
                        </div>
                        <div className="flex justify-between gap-2">
                          <span className="text-[#64748b] dark:text-[#94a3b8] font-semibold">
                            Vehículo:
                          </span>
                          <span className="font-bold text-[#0f172a] dark:text-white text-right">
                            {make} {model} {plate && `(${plate})`}
                          </span>
                        </div>
                        <div className="flex justify-between gap-2 pt-2 border-t border-slate-200 dark:border-slate-700">
                          <span className="text-[#64748b] dark:text-[#94a3b8] font-semibold">
                            Fecha y hora:
                          </span>
                          <span className="font-black text-[#009fe3] text-right">
                            {selectedDate && selectedTime
                              ? `${selectedDate} · ${selectedTime} hrs`
                              : "Pendiente seleccionar"}
                          </span>
                        </div>
                      </div>

                      {submitError && (
                        <div className="flex items-start gap-2 p-3 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-300 text-xs font-semibold">
                          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                          <span>{submitError}</span>
                        </div>
                      )}

                      <button
                        type="submit"
                        disabled={isSubmitting || !selectedDate || !selectedTime}
                        className="w-full h-12 rounded-full font-bold text-xs uppercase tracking-wider text-white bg-[#009fe3] hover:bg-[#0088c6] transition-all shadow-lg shadow-[#009fe3]/30 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 active:scale-95"
                      >
                        {isSubmitting ? (
                          <>
                            <Loader2 className="w-4 h-4 animate-spin" />
                            <span>Guardando reserva...</span>
                          </>
                        ) : (
                          <span>Confirmar reserva en taller</span>
                        )}
                      </button>
                    </div>
                  </div>

                  {/* Step 3 Bottom Back Nav */}
                  <div className="pt-2">
                    <button
                      type="button"
                      onClick={() => goToStep(2)}
                      className="inline-flex items-center gap-1.5 text-xs font-bold text-[#64748b] dark:text-[#94a3b8] hover:text-[#0f172a] dark:hover:text-white"
                    >
                      <ChevronLeft className="w-4 h-4" />
                      <span>Volver a datos del vehículo</span>
                    </button>
                  </div>
                </motion.form>
              )}

              {/* ==================== CONFIRMATION TICKET ==================== */}
              {confirmedBooking && (
                <motion.div
                  key="booking-success"
                  initial={{ opacity: 0, scale: 0.94 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ type: "spring", stiffness: 260, damping: 24 }}
                  className="py-6 sm:py-10 text-center space-y-6 max-w-xl mx-auto"
                >
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ type: "spring", stiffness: 360, damping: 20, delay: 0.1 }}
                    className="w-20 h-20 rounded-full bg-emerald-500/15 text-emerald-500 flex items-center justify-center mx-auto border-2 border-emerald-500/30 shadow-xl shadow-emerald-500/10"
                  >
                    <Check className="w-10 h-10 stroke-[2.5]" />
                  </motion.div>

                  <div className="space-y-2">
                    <span className="inline-block text-xs font-mono font-black tracking-widest uppercase px-4 py-1.5 rounded-full bg-[#009fe3]/10 text-[#009fe3] border border-[#009fe3]/30">
                      Código de Reserva: {confirmedBooking.bookingCode}
                    </span>
                    <h3 className="text-3xl sm:text-4xl font-black text-[#0f172a] dark:text-white tracking-tight">
                      ¡Hora Reservada con Éxito!
                    </h3>
                    <p className="text-sm text-[#475569] dark:text-[#94a3b8]">
                      Tu cita quedó registrada en nuestra agenda de Quality Maule SpA. Te confirmaremos por{" "}
                      <strong className="text-[#0f172a] dark:text-white">
                        {confirmedBooking.contactMethod}
                      </strong>
                      .
                    </p>
                  </div>

                  {/* Ticket Card */}
                  <div className="rounded-[22px] bg-slate-50 dark:bg-[#161e2c] border border-slate-200 dark:border-slate-700 p-6 text-left space-y-3 text-xs sm:text-sm shadow-sm">
                    <div className="flex justify-between gap-4 pb-3 border-b border-slate-200 dark:border-slate-700">
                      <span className="text-[#64748b] dark:text-[#94a3b8]">Servicio</span>
                      <span className="font-black text-[#0f172a] dark:text-white text-right">
                        {confirmedBooking.serviceName}
                      </span>
                    </div>
                    <div className="flex justify-between gap-4">
                      <span className="text-[#64748b] dark:text-[#94a3b8]">Fecha y hora</span>
                      <span className="font-black text-[#009fe3] text-right">
                        {formatLongDateEs(confirmedBooking.dateIso)} · {confirmedBooking.timeSlot} hrs
                      </span>
                    </div>
                    <div className="flex justify-between gap-4">
                      <span className="text-[#64748b] dark:text-[#94a3b8]">Vehículo</span>
                      <span className="font-bold text-[#0f172a] dark:text-white text-right">
                        {confirmedBooking.brandModel} ({confirmedBooking.plateNumber})
                      </span>
                    </div>
                    <div className="flex justify-between gap-4">
                      <span className="text-[#64748b] dark:text-[#94a3b8]">Estimado</span>
                      <span className="font-bold text-[#0f172a] dark:text-white text-right">
                        {formatCLP(confirmedBooking.estimatedPrice)} ·{" "}
                        {confirmedBooking.estimatedDuration}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 pt-3 border-t border-slate-200 dark:border-slate-700 text-xs text-[#64748b] dark:text-[#94a3b8]">
                      <MapPin className="w-4 h-4 text-[#009fe3] shrink-0" />
                      <span>Calle 9 Norte #1020 / #1040, Talca, Región del Maule</span>
                    </div>
                  </div>

                  {/* Post-Booking Actions */}
                  <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center justify-center gap-3 pt-2">
                    <a
                      href={`https://wa.me/56963936698?text=${encodeURIComponent(
                        `Hola Quality Maule! Acabo de agendar una hora en la web.\n• Código: ${confirmedBooking.bookingCode}\n• Servicio: ${confirmedBooking.serviceName}\n• Fecha: ${confirmedBooking.dateIso} a las ${confirmedBooking.timeSlot} hrs\n• Vehículo: ${confirmedBooking.brandModel} (${confirmedBooking.plateNumber})\n• Cliente: ${confirmedBooking.clientName}`
                      )}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="h-11 px-6 rounded-full text-xs font-bold text-white bg-[#009fe3] hover:bg-[#0088c6] shadow-lg shadow-[#009fe3]/25 transition-all inline-flex items-center justify-center gap-2"
                    >
                      <MessageCircle className="w-4 h-4" />
                      <span>Enviar por WhatsApp al taller</span>
                    </a>

                    <a
                      href={buildGoogleCalendarUrl(confirmedBooking)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="h-11 px-6 rounded-full text-xs font-bold text-[#0f172a] dark:text-white bg-white dark:bg-[#161e2c] border border-slate-300 dark:border-slate-700 hover:border-[#009fe3] transition-all inline-flex items-center justify-center gap-2"
                    >
                      <CalendarPlus className="w-4 h-4 text-[#009fe3]" />
                      <span>Guardar en Google Calendar</span>
                    </a>
                  </div>

                  <div>
                    <button
                      type="button"
                      onClick={resetWizard}
                      className="text-xs font-bold text-[#64748b] hover:text-[#009fe3] underline"
                    >
                      Agendar otra reserva
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
            </div>
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
}
