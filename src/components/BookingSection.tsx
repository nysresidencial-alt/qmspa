"use client";

import { useState } from "react";
import {
  Check,
  X,
  Calendar as CalendarIcon,
  Clock,
  Car,
  Phone,
  Mail,
  User,
  Wrench,
  Flame,
  Cpu,
  Droplets,
  Disc3,
  Volume2,
  Battery,
  Snowflake,
  HelpCircle,
  Sparkles,
  ShieldCheck,
  ChevronRight,
} from "lucide-react";
import { ScrollReveal } from "./MotionPrimitives";

// Damage options for Carrocería & Pintura
const damageTypes = [
  { id: "aranazos", label: "Arañazos y Rayones", icon: "⚡" },
  { id: "abolladura", label: "Abolladura profunda", icon: "🔨" },
  { id: "accidente", label: "Daños por colisión / choque", icon: "💥" },
  { id: "parachoques", label: "Parachoques o faldón agrietado", icon: "🛡️" },
  { id: "barniz", label: "Barniz descascarado o quemado", icon: "✨" },
  { id: "descolorida", label: "Pintura descolorida por el sol", icon: "☀️" },
  { id: "remolinos", label: "Remolinos / falta de brillo", icon: "🌀" },
  { id: "otro", label: "Pintura completa de vehículo", icon: "🎨" },
];

// Mechanical services options
const mecanicaOptions = [
  { id: "pauta", label: "Mantención por pauta oficial", icon: Wrench, desc: "Inspección 45 puntos" },
  { id: "aceite", label: "Cambio de aceite y filtros", icon: Droplets, desc: "Sintético certificado" },
  { id: "scanner", label: "Scanner diagnóstico OBD-II", icon: Cpu, desc: "Luz Check Engine" },
  { id: "frenos", label: "Frenos, discos y pastillas", icon: Disc3, desc: "Seguridad de frenado" },
  { id: "suspension", label: "Suspensión y tren delantero", icon: Volume2, desc: "Amortiguadores y bujes" },
  { id: "bateria", label: "Batería y sistema eléctrico", icon: Battery, desc: "Carga y alternador" },
  { id: "clima", label: "Aire acondicionado y calefacción", icon: Snowflake, desc: "Recarga de gas R134a" },
  { id: "revision-general", label: "Diagnóstico general de ruidos", icon: HelpCircle, desc: "Evaluación en taller" },
];

const mileageOptions = ["10.000 km", "20.000 km", "30.000 km", "50.000 km", "100.000+ km", "Revisión puntual"];

type CarView = "left" | "right" | "top" | "front" | "rear";
type BookingDivision = "mecanica" | "carroceria";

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

const availableSlots = ["8:30", "9:30", "10:30", "11:30", "14:00", "15:00", "16:00", "17:00"];

export function BookingSection() {
  const [step, setStep] = useState<1 | 2 | 3>(1);

  // Master Division Selection
  const [division, setDivision] = useState<BookingDivision>("mecanica");

  // Step 1: Mecánica fields
  const [selectedMileage, setSelectedMileage] = useState("20.000 km");
  const [selectedMecanicaTasks, setSelectedMecanicaTasks] = useState<string[]>([
    "Mantención por pauta oficial",
  ]);

  // Step 1: Carrocería & Hotspots fields
  const [currentView, setCurrentView] = useState<CarView>("left");
  const [selectedParts, setSelectedParts] = useState<string[]>([]);
  const [selectedDamages, setSelectedDamages] = useState<string[]>(["abolladura"]);

  // Common notes
  const [notes, setNotes] = useState("");

  // Step 2: Car Specs
  const [make, setMake] = useState("");
  const [model, setModel] = useState("");
  const [year, setYear] = useState("");
  const [plate, setPlate] = useState("");
  const [color, setColor] = useState("");
  const [paintCode, setPaintCode] = useState("");

  // Step 3: Date & Contact
  const [selectedDate, setSelectedDate] = useState("2026-11-28");
  const [selectedTime, setSelectedTime] = useState("09:30");
  const [clientName, setClientName] = useState("");
  const [clientPhone, setClientPhone] = useState("");
  const [clientEmail, setClientEmail] = useState("");
  const [contactMethod, setContactMethod] = useState<"whatsapp" | "llamada" | "correo">("whatsapp");

  const [isSuccess, setIsSuccess] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const togglePart = (partName: string) => {
    setSelectedParts((prev) =>
      prev.includes(partName) ? prev.filter((p) => p !== partName) : [...prev, partName]
    );
  };

  const toggleDamage = (damageId: string) => {
    setSelectedDamages((prev) =>
      prev.includes(damageId) ? prev.filter((d) => d !== damageId) : [...prev, damageId]
    );
  };

  const toggleMecanicaTask = (label: string) => {
    setSelectedMecanicaTasks((prev) =>
      prev.includes(label) ? prev.filter((t) => t !== label) : [...prev, label]
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    setTimeout(() => {
      setIsSubmitting(false);
      setIsSuccess(true);
    }, 700);
  };

  const daysList = [
    { iso: "2026-11-28", day: "28", name: "Sáb", status: "open" },
    { iso: "2026-11-30", day: "30", name: "Lun", status: "open" },
    { iso: "2026-12-01", day: "01", name: "Mar", status: "open" },
    { iso: "2026-12-02", day: "02", name: "Mié", status: "full" },
    { iso: "2026-12-03", day: "03", name: "Jue", status: "open" },
    { iso: "2026-12-04", day: "04", name: "Vie", status: "open" },
  ];

  return (
    <section id="booking" className="pt-24 sm:pt-32 pb-20 bg-white dark:bg-[#090d12] transition-colors">
      <div className="max-w-[1160px] mx-auto px-4 sm:px-8">
        {/* Section Head */}
        <ScrollReveal>
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div>
            <span className="text-xs font-black tracking-[0.18em] uppercase text-[#009fe3] block mb-3">
              05 CITA EN TALLER
            </span>
            <h2 className="text-4xl sm:text-6xl lg:text-[72px] font-black tracking-[-0.035em] text-[#0f172a] dark:text-[#f8fafc] leading-[0.95]">
              Reserva una valoración
            </h2>
          </div>
          <p className="text-sm sm:text-base text-[#334155] dark:text-[#94a3b8] font-semibold max-w-sm leading-relaxed">
            Revisamos tu vehículo en nuestro taller central en calle 9 Norte #1020, Talca, y te entregamos la cotización técnica en persona.
          </p>
        </div>
        </ScrollReveal>

        {/* Wizard Container */}
        <ScrollReveal delay={0.14} scale={0.985}>
        <div className="rounded-[24px] bg-white dark:bg-[#101620] border border-slate-300 dark:border-[#1e293b] p-6 sm:p-12 shadow-xl shadow-slate-900/5">
          {/* 3 Steps Row Indicator */}
          <div className="grid grid-cols-3 border-b border-slate-200 dark:border-[#1e293b] pb-6 mb-10 text-xs font-bold uppercase tracking-wider">
            <button
              onClick={() => setStep(1)}
              className={`text-left pb-2 transition-colors border-b-2 -mb-[25px] ${
                step === 1
                  ? "text-[#009fe3] border-[#009fe3]"
                  : step > 1
                  ? "text-[#009fe3]/70 border-[#009fe3]/40"
                  : "text-[#94a3b8] border-transparent"
              }`}
            >
              1 Servicio & Daños {step > 1 && "✓"}
            </button>
            <button
              onClick={() => step > 1 && setStep(2)}
              className={`text-center pb-2 transition-colors border-b-2 -mb-[25px] ${
                step === 2
                  ? "text-[#009fe3] border-[#009fe3]"
                  : step > 2
                  ? "text-[#009fe3]/70 border-[#009fe3]/40"
                  : "text-[#94a3b8] border-transparent"
              }`}
            >
              2 Tu vehículo {step > 2 && "✓"}
            </button>
            <button
              onClick={() => step > 2 && setStep(3)}
              className={`text-right pb-2 transition-colors border-b-2 -mb-[25px] ${
                step === 3
                  ? "text-[#009fe3] border-[#009fe3]"
                  : "text-[#94a3b8] border-transparent"
              }`}
            >
              3 Fecha y contacto
            </button>
          </div>

          {/* STEP 1: DUAL-PILLAR DIVISION SELECTION & TASKS */}
          {step === 1 && (
            <div className="space-y-10 animate-in fade-in duration-300">
              {/* Division Master Switcher Cards */}
              <div>
                <h3 className="text-2xl sm:text-3xl font-extrabold text-[#0f172a] dark:text-[#f8fafc] mb-2 tracking-tight">
                  ¿Qué especialidad necesita tu vehículo?
                </h3>
                <p className="text-xs text-[#64748b] dark:text-[#94a3b8] mb-6">
                  Elige la división para asignarte el box de atención y técnico adecuado.
                </p>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Card 1: Mecánica */}
                  <button
                    type="button"
                    onClick={() => setDivision("mecanica")}
                    className={`p-6 rounded-[20px] text-left border-2 transition-all flex items-start gap-4 ${
                      division === "mecanica"
                        ? "bg-[#009fe3]/5 border-[#009fe3] ring-1 ring-[#009fe3] shadow-md shadow-[#009fe3]/10"
                        : "bg-slate-50 dark:bg-[#161e2c] border-slate-200 dark:border-slate-800 hover:border-slate-400"
                    }`}
                  >
                    <div
                      className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 transition-colors ${
                        division === "mecanica"
                          ? "bg-[#009fe3] text-white shadow-md shadow-[#009fe3]/30"
                          : "bg-white dark:bg-slate-800 text-[#475569] dark:text-slate-300 border border-slate-200 dark:border-slate-700"
                      }`}
                    >
                      <Wrench className="w-6 h-6" />
                    </div>
                    <div className="space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="text-base font-black text-[#0f172a] dark:text-[#f8fafc]">
                          Mecánica & Mantenimiento
                        </span>
                        {division === "mecanica" && (
                          <span className="text-[11px] font-bold text-[#009fe3] bg-[#009fe3]/10 px-2.5 py-0.5 rounded-full">
                            Seleccionado
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-[#475569] dark:text-[#94a3b8] leading-relaxed">
                        Pautas por kilometraje, cambio de aceite sintético, scanner computarizado, frenos, tren delantero y motor.
                      </p>
                    </div>
                  </button>

                  {/* Card 2: Desabolladura & Pintura */}
                  <button
                    type="button"
                    onClick={() => setDivision("carroceria")}
                    className={`p-6 rounded-[20px] text-left border-2 transition-all flex items-start gap-4 ${
                      division === "carroceria"
                        ? "bg-[#009fe3]/5 border-[#009fe3] ring-1 ring-[#009fe3] shadow-md shadow-[#009fe3]/10"
                        : "bg-slate-50 dark:bg-[#161e2c] border-slate-200 dark:border-slate-800 hover:border-slate-400"
                    }`}
                  >
                    <div
                      className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 transition-colors ${
                        division === "carroceria"
                          ? "bg-[#009fe3] text-white shadow-md shadow-[#009fe3]/30"
                          : "bg-white dark:bg-slate-800 text-[#475569] dark:text-slate-300 border border-slate-200 dark:border-slate-700"
                      }`}
                    >
                      <Flame className="w-6 h-6" />
                    </div>
                    <div className="space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="text-base font-black text-[#0f172a] dark:text-[#f8fafc]">
                          Desabolladura & Pintura al Horno
                        </span>
                        {division === "carroceria" && (
                          <span className="text-[11px] font-bold text-[#009fe3] bg-[#009fe3]/10 px-2.5 py-0.5 rounded-full">
                            Seleccionado
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-[#475569] dark:text-[#94a3b8] leading-relaxed">
                        Reparación de choques, cabina térmica a 60°C, tintometría OEM, parachoques y pulido cerámico 9H.
                      </p>
                    </div>
                  </button>
                </div>
              </div>

              {/* DIVISION 1 FLOW: MECÁNICA AUTOMOTRIZ */}
              {division === "mecanica" && (
                <div className="space-y-8 pt-4 border-t border-slate-200 dark:border-slate-800 animate-in fade-in duration-300">
                  {/* Kilometraje Chips */}
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-[#475569] dark:text-[#94a3b8] mb-2.5">
                      1. Kilometraje aproximado del vehículo
                    </label>
                    <div className="flex flex-wrap gap-2">
                      {mileageOptions.map((mil) => {
                        const isSelected = selectedMileage === mil;
                        return (
                          <button
                            key={mil}
                            type="button"
                            onClick={() => setSelectedMileage(mil)}
                            className={`px-4 py-2 rounded-xl text-xs font-bold border transition-all ${
                              isSelected
                                ? "bg-[#009fe3] border-[#009fe3] text-white shadow-md shadow-[#009fe3]/25"
                                : "bg-white dark:bg-[#161e2c] border-slate-200 dark:border-slate-800 text-[#334155] dark:text-[#94a3b8] hover:border-[#009fe3]"
                            }`}
                          >
                            {mil}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Intervenciones mecánicas requeridas */}
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-[#475569] dark:text-[#94a3b8] mb-3">
                      2. Selecciona los servicios mecánicos que necesitas:
                    </label>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                      {mecanicaOptions.map((item) => {
                        const isSelected = selectedMecanicaTasks.includes(item.label);
                        const Icon = item.icon;
                        return (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => toggleMecanicaTask(item.label)}
                            className={`p-4 rounded-[16px] text-left border transition-all flex flex-col justify-between h-28 ${
                              isSelected
                                ? "bg-[#009fe3]/5 border-[#009fe3] text-[#0f172a] dark:text-white ring-1 ring-[#009fe3]"
                                : "bg-white dark:bg-[#161e2c] border-slate-200 dark:border-slate-800 text-[#475569] dark:text-[#94a3b8] hover:border-[#009fe3]/60"
                            }`}
                          >
                            <div className="flex items-center justify-between w-full">
                              <div
                                className={`w-8 h-8 rounded-lg flex items-center justify-center ${
                                  isSelected
                                    ? "bg-[#009fe3] text-white"
                                    : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400"
                                }`}
                              >
                                <Icon className="w-4 h-4" />
                              </div>
                              <div
                                className={`w-5 h-5 rounded-full border flex items-center justify-center ${
                                  isSelected
                                    ? "bg-[#009fe3] border-[#009fe3] text-white"
                                    : "border-slate-300 dark:border-slate-700"
                                }`}
                              >
                                {isSelected && <Check className="w-3 h-3" />}
                              </div>
                            </div>
                            <div>
                              <span className="text-xs font-bold block leading-tight">
                                {item.label}
                              </span>
                              <span className="text-[10px] text-slate-400 block mt-0.5">
                                {item.desc}
                              </span>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}

              {/* DIVISION 2 FLOW: DESABOLLADURA & PINTURA AL HORNO */}
              {division === "carroceria" && (
                <div className="space-y-8 pt-4 border-t border-slate-200 dark:border-slate-800 animate-in fade-in duration-300">
                  <div>
                    <h4 className="text-lg font-bold text-[#0f172a] dark:text-[#f8fafc] mb-1">
                      Marca las piezas con daño en el esquema 2D
                    </h4>
                    <p className="text-xs text-[#64748b] dark:text-[#94a3b8] mb-4">
                      Haz clic sobre los puntos de impacto para indicar las zonas afectadas de la carrocería.
                    </p>

                    {/* Quick Chips */}
                    <div className="flex flex-wrap gap-2 mb-4">
                      <button
                        type="button"
                        onClick={() => togglePart("Toda la carrocería (pintura completa)")}
                        className={`px-4 py-1.5 rounded-full text-xs font-semibold border transition-all ${
                          selectedParts.includes("Toda la carrocería (pintura completa)")
                            ? "bg-[#009fe3] border-[#009fe3] text-white shadow-md shadow-[#009fe3]/25"
                            : "bg-white dark:bg-[#161e2c] border-slate-300 dark:border-slate-700 text-[#2d3139] dark:text-[#f8fafc] hover:border-[#009fe3]"
                        }`}
                      >
                        Toda la carrocería (pintura completa)
                      </button>
                      <button
                        type="button"
                        onClick={() => togglePart("Las 4 llantas")}
                        className={`px-4 py-1.5 rounded-full text-xs font-semibold border transition-all ${
                          selectedParts.includes("Las 4 llantas")
                            ? "bg-[#009fe3] border-[#009fe3] text-white shadow-md shadow-[#009fe3]/25"
                            : "bg-white dark:bg-[#161e2c] border-slate-300 dark:border-slate-700 text-[#2d3139] dark:text-[#f8fafc] hover:border-[#009fe3]"
                        }`}
                      >
                        Las 4 llantas
                      </button>
                    </div>

                    {/* View Selector Tabs */}
                    <div className="space-y-4">
                      <div className="flex items-center gap-2 p-1.5 rounded-full bg-slate-100 dark:bg-[#161e2c] border border-slate-200 dark:border-slate-800 w-fit overflow-x-auto shadow-inner">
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
                            className={`px-4 py-1.5 rounded-full text-xs font-bold transition-all ${
                              currentView === v.id
                                ? "bg-[#009fe3] text-white shadow-sm"
                                : "text-[#64748b] dark:text-[#94a3b8] hover:text-[#0f172a] dark:hover:text-white"
                            }`}
                          >
                            {v.label}
                          </button>
                        ))}
                      </div>

                      {/* Interactive Wireframe Canvas / SVG representation */}
                      <div className="relative w-full aspect-[2/1] sm:aspect-[2.4/1] rounded-[20px] bg-slate-50 dark:bg-[#090d12] border-2 border-slate-200 dark:border-[#1e293b] flex items-center justify-center overflow-hidden p-6 shadow-inner">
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

                        {/* Hotspots clickable points in QM Celeste */}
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
                                {isSelected ? <Check className="w-3.5 h-3.5" /> : <span className="w-1.5 h-1.5 rounded-full bg-current" />}
                              </span>

                              {/* Tooltip */}
                              <span className="absolute bottom-full mb-1.5 hidden group-hover:block whitespace-nowrap text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-[#0f172a] text-white shadow-xl pointer-events-none">
                                {spot.name}
                              </span>
                            </button>
                          );
                        })}
                      </div>

                      {/* Selected Parts List Chips */}
                      {selectedParts.length > 0 && (
                        <div className="pt-2">
                          <span className="text-xs font-bold text-[#64748b] dark:text-[#94a3b8] block mb-2">
                            Piezas seleccionadas ({selectedParts.length}):
                          </span>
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
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Damage Types */}
                  <div className="space-y-4 pt-4 border-t border-slate-200 dark:border-slate-800">
                    <h4 className="text-base font-bold text-[#0f172a] dark:text-[#f8fafc]">
                      Tipo de daño o acabado requerido:
                    </h4>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                      {damageTypes.map((d) => {
                        const isSelected = selectedDamages.includes(d.id);
                        return (
                          <button
                            key={d.id}
                            type="button"
                            onClick={() => toggleDamage(d.id)}
                            className={`p-3.5 rounded-[16px] text-left border transition-all flex flex-col justify-between h-24 ${
                              isSelected
                                ? "bg-white dark:bg-[#161e2c] border-[#009fe3] text-[#009fe3] shadow-md shadow-[#009fe3]/15"
                                : "bg-white dark:bg-[#101620] border-slate-200 dark:border-slate-800 text-[#475569] dark:text-[#94a3b8] hover:border-[#009fe3]/60"
                            }`}
                          >
                            <div className="flex items-center justify-between w-full">
                              <span className="text-xl">{d.icon}</span>
                              <div
                                className={`w-4 h-4 rounded-full border flex items-center justify-center ${
                                  isSelected
                                    ? "bg-[#009fe3] border-[#009fe3] text-white"
                                    : "border-slate-300 dark:border-slate-700"
                                }`}
                              >
                                {isSelected && <Check className="w-2.5 h-2.5" />}
                              </div>
                            </div>
                            <span className="text-xs font-bold leading-tight line-clamp-2">
                              {d.label}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}

              {/* Shared Notes */}
              <div className="pt-4 border-t border-slate-200 dark:border-slate-800">
                <label className="block text-xs font-bold uppercase tracking-wider text-[#64748b] dark:text-[#94a3b8] mb-2">
                  ¿Algún detalle o síntoma adicional? (Opcional)
                </label>
                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder={
                    division === "mecanica"
                      ? "Ej: Testigo de check engine encendido, ruido al frenar, tirón en segunda marcha..."
                      : "Ej: Abolladura con raspón en puerta derecha, rayón profundo en el guardafango..."
                  }
                  className="w-full px-4 py-3 rounded-[14px] bg-white dark:bg-[#161e2c] border border-slate-300 dark:border-slate-700 text-[#0f172a] dark:text-[#f8fafc] text-sm focus:outline-none focus:border-[#009fe3]"
                />
              </div>

              {/* Action */}
              <div className="flex justify-end pt-4 border-t border-slate-200 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  className="h-12 px-8 rounded-full font-bold text-xs uppercase tracking-wider text-white bg-[#009fe3] hover:bg-[#0088c6] shadow-md shadow-[#009fe3]/25 transition-all flex items-center gap-2"
                >
                  <span>Continuar a datos del vehículo</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* STEP 2: CAR DETAILS */}
          {step === 2 && (
            <div className="space-y-8 animate-in fade-in duration-300">
              <div>
                <h3 className="text-2xl sm:text-3xl font-extrabold text-[#0f172a] dark:text-[#f8fafc] mb-2 tracking-tight">
                  Datos de tu vehículo
                </h3>
                <p className="text-xs text-[#64748b] dark:text-[#94a3b8]">
                  Necesitamos los datos para preparar el box con el elevador o cabina adecuada.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#64748b] dark:text-[#94a3b8] mb-1.5">
                    Marca *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Ej: Toyota, Hyundai, Chevrolet, Nissan..."
                    value={make}
                    onChange={(e) => setMake(e.target.value)}
                    className="w-full h-11 px-4 rounded-[12px] bg-white dark:bg-[#161e2c] border border-slate-300 dark:border-slate-700 text-[#0f172a] dark:text-[#f8fafc] text-sm focus:outline-none focus:border-[#009fe3]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#64748b] dark:text-[#94a3b8] mb-1.5">
                    Modelo *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Ej: Hilux, Tucson, Tracker, Versa..."
                    value={model}
                    onChange={(e) => setModel(e.target.value)}
                    className="w-full h-11 px-4 rounded-[12px] bg-white dark:bg-[#161e2c] border border-slate-300 dark:border-slate-700 text-[#0f172a] dark:text-[#f8fafc] text-sm focus:outline-none focus:border-[#009fe3]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#64748b] dark:text-[#94a3b8] mb-1.5">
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
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#64748b] dark:text-[#94a3b8] mb-1.5">
                    Color (Opcional)
                  </label>
                  <input
                    type="text"
                    placeholder="Ej: Blanco, Gris Plata, Rojo metalizado..."
                    value={color}
                    onChange={(e) => setColor(e.target.value)}
                    className="w-full h-11 px-4 rounded-[12px] bg-white dark:bg-[#161e2c] border border-slate-300 dark:border-slate-700 text-[#0f172a] dark:text-[#f8fafc] text-sm focus:outline-none focus:border-[#009fe3]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#64748b] dark:text-[#94a3b8] mb-1.5">
                    Patente (Chilena) *
                  </label>
                  <input
                    type="text"
                    maxLength={8}
                    placeholder="ABCD12 o AB1234"
                    value={plate}
                    onChange={(e) => setPlate(e.target.value.toUpperCase())}
                    className="w-full h-11 px-4 rounded-[12px] bg-white dark:bg-[#161e2c] border border-slate-300 dark:border-slate-700 text-[#009fe3] font-mono font-bold tracking-wider text-sm focus:outline-none focus:border-[#009fe3]"
                  />
                </div>

                {division === "carroceria" && (
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-[#64748b] dark:text-[#94a3b8] mb-1.5">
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

              {/* Actions */}
              <div className="flex items-center justify-between pt-6 border-t border-slate-200 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="text-xs font-bold text-[#64748b] dark:text-[#94a3b8] hover:text-[#0f172a] dark:hover:text-white"
                >
                  Atrás
                </button>
                <button
                  type="button"
                  onClick={() => setStep(3)}
                  className="h-12 px-8 rounded-full font-bold text-xs uppercase tracking-wider text-white bg-[#009fe3] hover:bg-[#0088c6] shadow-md shadow-[#009fe3]/25 transition-all flex items-center gap-2"
                >
                  <span>Continuar a fecha y hora</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* STEP 3: DATE & CONTACT & SUMMARY */}
          {step === 3 && !isSuccess && (
            <form onSubmit={handleSubmit} className="space-y-8 animate-in fade-in duration-300">
              <div>
                <h3 className="text-2xl sm:text-3xl font-extrabold text-[#0f172a] dark:text-[#f8fafc] mb-2 tracking-tight">
                  ¿Cuándo puedes traerlo a Quality Maule?
                </h3>
                <p className="text-xs text-[#64748b] dark:text-[#94a3b8]">
                  La recepción técnica toma aprox. 20 a 30 minutos en calle 9 Norte #1020, Talca.
                </p>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                {/* Col 1: Date & Slots */}
                <div className="lg:col-span-5 space-y-5">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-[#475569] dark:text-[#94a3b8] mb-2">
                      Selecciona un día
                    </label>
                    <div className="grid grid-cols-3 sm:grid-cols-6 lg:grid-cols-3 gap-2">
                      {daysList.map((d) => {
                        const isSelected = selectedDate === d.iso;
                        const isFull = d.status === "full";
                        return (
                          <button
                            key={d.iso}
                            type="button"
                            disabled={isFull}
                            onClick={() => setSelectedDate(d.iso)}
                            className={`p-2.5 rounded-[14px] text-center border transition-all ${
                              isFull
                                ? "bg-slate-100 dark:bg-[#090d12] border-slate-200 dark:border-slate-800 text-[#94a3b8] opacity-40 line-through cursor-not-allowed"
                                : isSelected
                                ? "bg-[#009fe3] border-[#009fe3] text-white shadow-md shadow-[#009fe3]/30"
                                : "bg-white dark:bg-[#161e2c] border-slate-200 dark:border-slate-800 text-[#0f172a] dark:text-[#f8fafc] hover:border-[#009fe3]"
                            }`}
                          >
                            <span className="text-[10px] font-bold block uppercase">{d.name}</span>
                            <span className="text-base font-extrabold block">{d.day}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-[#475569] dark:text-[#94a3b8] mb-2">
                      Franjas horarias disponibles
                    </label>
                    <div className="grid grid-cols-4 gap-2">
                      {availableSlots.map((time) => {
                        const isSelected = selectedTime === time;
                        return (
                          <button
                            key={time}
                            type="button"
                            onClick={() => setSelectedTime(time)}
                            className={`py-2 rounded-[10px] text-xs font-bold border transition-all ${
                              isSelected
                                ? "bg-[#2d3139] text-white border-[#2d3139] shadow-sm"
                                : "bg-white dark:bg-[#161e2c] border-slate-200 dark:border-slate-800 text-[#2d3139] dark:text-[#f8fafc] hover:border-[#009fe3]"
                            }`}
                          >
                            {time}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* Col 2: Contact Form */}
                <div className="lg:col-span-4 space-y-4">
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
                      className="w-full h-10 px-3.5 rounded-[12px] bg-white dark:bg-[#161e2c] border border-slate-300 dark:border-slate-700 text-[#0f172a] dark:text-[#f8fafc] text-sm focus:outline-none focus:border-[#009fe3]"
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
                      className="w-full h-10 px-3.5 rounded-[12px] bg-white dark:bg-[#161e2c] border border-slate-300 dark:border-slate-700 text-[#0f172a] dark:text-[#f8fafc] text-sm focus:outline-none focus:border-[#009fe3]"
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
                      className="w-full h-10 px-3.5 rounded-[12px] bg-white dark:bg-[#161e2c] border border-slate-300 dark:border-slate-700 text-[#0f172a] dark:text-[#f8fafc] text-sm focus:outline-none focus:border-[#009fe3]"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold uppercase tracking-wider text-[#475569] dark:text-[#94a3b8] mb-1.5">
                      ¿Cómo te contactamos?
                    </label>
                    <div className="grid grid-cols-3 gap-1.5 p-1 rounded-full bg-slate-100 dark:bg-[#161e2c] border border-slate-200 dark:border-slate-800">
                      {[
                        { id: "whatsapp", label: "WhatsApp" },
                        { id: "llamada", label: "Llamada" },
                        { id: "correo", label: "Correo" },
                      ].map((m) => (
                        <button
                          key={m.id}
                          type="button"
                          onClick={() => setContactMethod(m.id as any)}
                          className={`py-1 rounded-full text-[11px] font-bold transition-all ${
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

                {/* Col 3: Summary Card */}
                <div className="lg:col-span-3 rounded-[18px] bg-slate-50 dark:bg-[#161e2c] border border-slate-200 dark:border-slate-700 p-5 space-y-4 shadow-sm">
                  <h4 className="text-sm font-black uppercase tracking-wider text-[#0f172a] dark:text-white border-b border-slate-200 dark:border-slate-700 pb-2 flex items-center justify-between">
                    <span>Tu reserva QM</span>
                    <span className="text-[10px] text-[#009fe3] font-bold">
                      {division === "mecanica" ? "Mecánica" : "Pintura"}
                    </span>
                  </h4>

                  <div className="space-y-3 text-xs">
                    <div>
                      <span className="text-[10px] uppercase font-bold text-[#64748b] dark:text-[#94a3b8] block">
                        DIVISIÓN & TRABAJO
                      </span>
                      <span className="font-semibold text-[#0f172a] dark:text-white block">
                        {division === "mecanica"
                          ? `Mecánica (${selectedMileage})`
                          : "Carrocería & Pintura al Horno"}
                      </span>
                      <span className="text-[11px] text-slate-500 block mt-0.5">
                        {division === "mecanica"
                          ? selectedMecanicaTasks.join(", ")
                          : selectedParts.length > 0
                          ? selectedParts.join(", ")
                          : "Inspección de carrocería"}
                      </span>
                    </div>

                    <div>
                      <span className="text-[10px] uppercase font-bold text-[#64748b] dark:text-[#94a3b8] block">
                        VEHÍCULO
                      </span>
                      <span className="font-semibold text-[#0f172a] dark:text-white">
                        {make || "Vehículo"} {model} {plate && `(${plate})`}
                      </span>
                    </div>

                    <div>
                      <span className="text-[10px] uppercase font-bold text-[#64748b] dark:text-[#94a3b8] block">
                        RECEPCIÓN
                      </span>
                      <span className="font-bold text-[#009fe3]">
                        {selectedDate} a las {selectedTime} hrs
                      </span>
                      <span className="text-[10px] text-slate-500 block">
                        Calle 9 Norte #1020, Talca
                      </span>
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full h-12 rounded-full font-bold text-xs uppercase tracking-wider text-white bg-[#009fe3] hover:bg-[#0088c6] transition-all shadow-md shadow-[#009fe3]/25 disabled:opacity-50"
                  >
                    {isSubmitting ? "Confirmando..." : "Confirmar valoración"}
                  </button>
                </div>
              </div>

              {/* Bottom Nav */}
              <div className="flex items-center justify-between pt-4 border-t border-slate-200 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  className="text-xs font-bold text-[#64748b] dark:text-[#94a3b8] hover:text-[#0f172a] dark:hover:text-white"
                >
                  Atrás
                </button>
              </div>
            </form>
          )}

          {/* SUCCESS MODAL */}
          {isSuccess && (
            <div className="text-center py-12 space-y-5 animate-in zoom-in-95 duration-300">
              <div className="w-16 h-16 rounded-full bg-emerald-500/10 text-emerald-500 flex items-center justify-center mx-auto border border-emerald-500/20 shadow-lg shadow-emerald-500/10">
                <Check className="w-8 h-8" />
              </div>
              <h3 className="text-3xl font-black text-[#0f172a] dark:text-white tracking-tight">
                ¡Cita Agendada en Quality Maule!
              </h3>
              <p className="text-sm text-[#475569] dark:text-[#94a3b8] max-w-md mx-auto leading-relaxed">
                Hemos recibido tu solicitud para{" "}
                <strong className="text-[#0f172a] dark:text-white">
                  {division === "mecanica" ? "Mecánica & Mantenimiento" : "Carrocería & Pintura"}
                </strong>
                . Te contactaremos por {contactMethod} para confirmar la recepción en calle 9 Norte #1020, Talca.
              </p>
              <div className="pt-4">
                <button
                  type="button"
                  onClick={() => {
                    setIsSuccess(false);
                    setStep(1);
                  }}
                  className="h-11 px-7 rounded-full text-xs font-bold text-white bg-[#009fe3] hover:bg-[#0088c6] transition-all"
                >
                  Agendar otra cita
                </button>
              </div>
            </div>
          )}
        </div>
        </ScrollReveal>
      </div>
    </section>
  );
}
