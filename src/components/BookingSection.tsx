"use client";

import { useState } from "react";
import { Check, X, Upload, Calendar as CalendarIcon, Clock, Car, Phone, Mail, User } from "lucide-react";

// Damage options
const damageTypes = [
  { id: "aranazos", label: "Arañazos", icon: "⚡" },
  { id: "abolladura", label: "Abolladura", icon: "🔨" },
  { id: "accidente", label: "Daños por accidente", icon: "💥" },
  { id: "parachoques", label: "Parachoques agrietado", icon: "🛡️" },
  { id: "piedras", label: "Impactos de piedras", icon: "🪨" },
  { id: "barniz", label: "Barniz que se pela", icon: "✨" },
  { id: "descolorida", label: "Pintura descolorida", icon: "☀️" },
  { id: "remolinos", label: "Remolinos / pintura apagada", icon: "🌀" },
  { id: "llanta", label: "Llanta dañada", icon: "🛞" },
  { id: "otro", label: "No estoy seguro", icon: "❓" },
];

// Car hotspots per view
type CarView = "left" | "right" | "top" | "front" | "rear";

interface Hotspot {
  id: string;
  name: string;
  x: number; // percentage
  y: number; // percentage
}

const carHotspots: Record<CarView, Hotspot[]> = {
  left: [
    { id: "parachoque-del", name: "Parachoques delantero", x: 14, y: 64 },
    { id: "faro-del", name: "Faro delantero", x: 20, y: 52 },
    { id: "guardabarros-del", name: "Aleta / Guardabarros del.", x: 26, y: 55 },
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
    { id: "guardabarros-del-r", name: "Aleta / Guardabarros del.", x: 74, y: 55 },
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

  // Step 1: Damages & Car Hotspots
  const [currentView, setCurrentView] = useState<CarView>("left");
  const [selectedParts, setSelectedParts] = useState<string[]>([]);
  const [selectedDamages, setSelectedDamages] = useState<string[]>(["abolladura"]);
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
  const [contactMethod, setContactMethod] = useState<"llamada" | "whatsapp" | "correo">("whatsapp");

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
    <section id="booking" className="pt-28 sm:pt-36 pb-20 bg-[#0b0b0c]">
      <div className="max-w-[1160px] mx-auto px-4 sm:px-8">
        {/* Section Head */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div>
            <span className="ar-label block mb-3">04 CITA</span>
            <h2 className="ar-h2">Reserva una valoración</h2>
          </div>
          <p className="text-sm sm:text-base text-[#8c8c93] max-w-sm leading-relaxed">
            Revisamos tu vehículo en el taller y te damos el presupuesto en persona. Sin precios online.
          </p>
        </div>

        {/* Wizard Container */}
        <div className="rounded-[22px] bg-[#151517] border border-[#2a2a2e] p-6 sm:p-12 shadow-2xl">
          {/* 3 Steps Row Indicator */}
          <div className="grid grid-cols-3 border-b border-[#2a2a2e] pb-6 mb-10 text-xs font-bold uppercase tracking-wider">
            <button
              onClick={() => setStep(1)}
              className={`text-left pb-2 transition-colors border-b-2 -mb-[25px] ${
                step === 1
                  ? "text-[#f4f4f5] border-[#e31b23]"
                  : step > 1
                  ? "text-[#e31b23] border-[#e31b23]/50"
                  : "text-[#5e5e66] border-transparent"
              }`}
            >
              1 Daños {step > 1 && "✓"}
            </button>
            <button
              onClick={() => step > 1 && setStep(2)}
              className={`text-center pb-2 transition-colors border-b-2 -mb-[25px] ${
                step === 2
                  ? "text-[#f4f4f5] border-[#e31b23]"
                  : step > 2
                  ? "text-[#e31b23] border-[#e31b23]/50"
                  : "text-[#5e5e66] border-transparent"
              }`}
            >
              2 Tu vehículo {step > 2 && "✓"}
            </button>
            <button
              onClick={() => step > 2 && setStep(3)}
              className={`text-right pb-2 transition-colors border-b-2 -mb-[25px] ${
                step === 3
                  ? "text-[#f4f4f5] border-[#e31b23]"
                  : "text-[#5e5e66] border-transparent"
              }`}
            >
              3 Fecha y contacto
            </button>
          </div>

          {/* STEP 1: DAMAGE SELECTOR */}
          {step === 1 && (
            <div className="space-y-10 animate-in fade-in duration-300">
              <div>
                <h3 className="text-2xl sm:text-3xl font-extrabold text-[#f4f4f5] mb-2 tracking-tight">
                  ¿Dónde está el daño?
                </h3>
                <p className="text-xs text-[#8c8c93]">
                  Haz clic sobre las piezas afectadas en el esquema o selecciona atajos rápidos.
                </p>

                {/* Quick Chips */}
                <div className="flex flex-wrap gap-2 mt-4">
                  <button
                    onClick={() => togglePart("Toda la carrocería (pintura completa)")}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-all ${
                      selectedParts.includes("Toda la carrocería (pintura completa)")
                        ? "bg-[#e31b23] border-[#e31b23] text-white"
                        : "bg-[#1c1c1f] border-[#3a3a40] text-[#f4f4f5] hover:border-white/50"
                    }`}
                  >
                    Toda la carrocería (pintura completa)
                  </button>
                  <button
                    onClick={() => togglePart("Las 4 llantas")}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-all ${
                      selectedParts.includes("Las 4 llantas")
                        ? "bg-[#e31b23] border-[#e31b23] text-white"
                        : "bg-[#1c1c1f] border-[#3a3a40] text-[#f4f4f5] hover:border-white/50"
                    }`}
                  >
                    Las 4 llantas
                  </button>
                </div>
              </div>

              {/* View Selector Tabs (Izquierda, Derecha, Arriba, Delante, Detrás) */}
              <div className="space-y-4">
                <div className="flex items-center gap-2 p-1 rounded-full bg-[#1c1c1f] border border-[#2a2a2e] w-fit overflow-x-auto">
                  {[
                    { id: "left", label: "Izquierda" },
                    { id: "right", label: "Derecha" },
                    { id: "top", label: "Arriba" },
                    { id: "front", label: "Delante" },
                    { id: "rear", label: "Detrás" },
                  ].map((v) => (
                    <button
                      key={v.id}
                      onClick={() => setCurrentView(v.id as CarView)}
                      className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-all ${
                        currentView === v.id
                          ? "bg-white text-[#0b0b0c] shadow-sm"
                          : "text-[#8c8c93] hover:text-[#f4f4f5]"
                      }`}
                    >
                      {v.label}
                    </button>
                  ))}
                </div>

                {/* Interactive Wireframe Canvas / SVG representation */}
                <div className="relative w-full aspect-[2/1] sm:aspect-[2.4/1] rounded-[16px] bg-[#101012] border border-[#2a2a2e] flex items-center justify-center overflow-hidden p-6">
                  {/* Clean Vector Car Wireframe Silhouette */}
                  <svg
                    viewBox="0 0 800 350"
                    className="w-full h-full text-[#2a2a2e] stroke-current fill-none stroke-[2] opacity-80"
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

                  {/* Hotspots clickable points */}
                  {carHotspots[currentView].map((spot) => {
                    const isSelected = selectedParts.includes(spot.name);
                    return (
                      <button
                        key={spot.id}
                        type="button"
                        onClick={() => togglePart(spot.name)}
                        style={{ left: `${spot.x}%`, top: `${spot.y}%` }}
                        className={`absolute -translate-x-1/2 -translate-y-1/2 group flex items-center justify-center transition-all ${
                          isSelected ? "z-20" : "z-10"
                        }`}
                      >
                        <span
                          className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all shadow-md ${
                            isSelected
                              ? "bg-[#e31b23] border-white text-white scale-110 shadow-[#e31b23]/50"
                              : "bg-[#1c1c1f] border-[#3a3a40] hover:border-white text-[#8c8c93] hover:text-white"
                          }`}
                        >
                          {isSelected ? <Check className="w-3.5 h-3.5" /> : <span className="w-1.5 h-1.5 rounded-full bg-current" />}
                        </span>

                        {/* Tooltip */}
                        <span className="absolute bottom-full mb-1.5 hidden group-hover:block whitespace-nowrap text-[11px] font-bold px-2 py-0.5 rounded bg-[#0b0b0c] border border-[#2a2a2e] text-white shadow-lg pointer-events-none">
                          {spot.name}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {/* Selected Parts List Chips */}
                {selectedParts.length > 0 && (
                  <div className="pt-2">
                    <span className="text-xs font-semibold text-[#8c8c93] block mb-2">
                      Piezas seleccionadas ({selectedParts.length}):
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {selectedParts.map((part) => (
                        <span
                          key={part}
                          className="inline-flex items-center gap-1.5 text-xs font-medium text-white px-3 py-1 rounded-full bg-[#1c1c1f] border border-[#e31b23]/50"
                        >
                          <span>{part}</span>
                          <button
                            type="button"
                            onClick={() => togglePart(part)}
                            className="hover:text-[#e31b23]"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Damage Types (10 Tiles) */}
              <div className="space-y-4 pt-4 border-t border-[#2a2a2e]">
                <h4 className="text-lg font-bold text-[#f4f4f5]">¿Qué tipo de daño presenta?</h4>

                <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
                  {damageTypes.map((d) => {
                    const isSelected = selectedDamages.includes(d.id);
                    return (
                      <button
                        key={d.id}
                        type="button"
                        onClick={() => toggleDamage(d.id)}
                        className={`p-3.5 rounded-[14px] text-left border transition-all flex flex-col justify-between h-24 ${
                          isSelected
                            ? "bg-[#1c1c1f] border-[#e31b23] text-white shadow-md shadow-[#e31b23]/10"
                            : "bg-[#151517] border-[#2a2a2e] text-[#8c8c93] hover:border-[#3a3a40] hover:text-[#f4f4f5]"
                        }`}
                      >
                        <div className="flex items-center justify-between w-full">
                          <span className="text-xl">{d.icon}</span>
                          <div
                            className={`w-4 h-4 rounded-full border flex items-center justify-center ${
                              isSelected
                                ? "bg-[#e31b23] border-[#e31b23] text-white"
                                : "border-[#3a3a40]"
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

              {/* Notes */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#8c8c93] mb-2">
                  ¿Algo más que debamos saber? (Opcional)
                </label>
                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Explica detalles del daño o cualquier requerimiento específico..."
                  className="w-full px-4 py-3 rounded-[12px] bg-[#1c1c1f] border border-[#2a2a2e] text-[#f4f4f5] text-sm placeholder:text-[#5e5e66] focus:outline-none focus:border-[#e31b23]"
                />
              </div>

              {/* Action */}
              <div className="flex justify-end pt-4 border-t border-[#2a2a2e]">
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  className="h-12 px-8 rounded-full font-bold text-xs uppercase tracking-wider text-white bg-[#e31b23] hover:bg-[#c4161d] transition-all"
                >
                  Continuar
                </button>
              </div>
            </div>
          )}

          {/* STEP 2: CAR DETAILS */}
          {step === 2 && (
            <div className="space-y-8 animate-in fade-in duration-300">
              <div>
                <h3 className="text-2xl sm:text-3xl font-extrabold text-[#f4f4f5] mb-2 tracking-tight">
                  Tu vehículo
                </h3>
                <p className="text-xs text-[#8c8c93]">
                  Indícanos los datos del coche para preparar la recepción adecuada en el taller.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#8c8c93] mb-1.5">
                    Marca *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Ej: Toyota, Mazda, Ford..."
                    value={make}
                    onChange={(e) => setMake(e.target.value)}
                    className="w-full h-11 px-4 rounded-[12px] bg-[#1c1c1f] border border-[#2a2a2e] text-[#f4f4f5] text-sm focus:outline-none focus:border-[#e31b23]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#8c8c93] mb-1.5">
                    Modelo *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Ej: Hilux, CX-5, Ranger..."
                    value={model}
                    onChange={(e) => setModel(e.target.value)}
                    className="w-full h-11 px-4 rounded-[12px] bg-[#1c1c1f] border border-[#2a2a2e] text-[#f4f4f5] text-sm focus:outline-none focus:border-[#e31b23]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#8c8c93] mb-1.5">
                    Año (Opcional)
                  </label>
                  <input
                    type="text"
                    maxLength={4}
                    placeholder="Ej: 2022"
                    value={year}
                    onChange={(e) => setYear(e.target.value)}
                    className="w-full h-11 px-4 rounded-[12px] bg-[#1c1c1f] border border-[#2a2a2e] text-[#f4f4f5] text-sm focus:outline-none focus:border-[#e31b23]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#8c8c93] mb-1.5">
                    Color (Opcional)
                  </label>
                  <input
                    type="text"
                    placeholder="Ej: Blanco, Rojo metalizado..."
                    value={color}
                    onChange={(e) => setColor(e.target.value)}
                    className="w-full h-11 px-4 rounded-[12px] bg-[#1c1c1f] border border-[#2a2a2e] text-[#f4f4f5] text-sm focus:outline-none focus:border-[#e31b23]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#8c8c93] mb-1.5">
                    Patente (Chilena) *
                  </label>
                  <input
                    type="text"
                    maxLength={8}
                    placeholder="ABCD12 o AB1234"
                    value={plate}
                    onChange={(e) => setPlate(e.target.value.toUpperCase())}
                    className="w-full h-11 px-4 rounded-[12px] bg-[#1c1c1f] border border-[#2a2a2e] text-[#f4f4f5] text-sm font-mono font-bold tracking-wider focus:outline-none focus:border-[#e31b23]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#8c8c93] mb-1.5">
                    Código de pintura (Opcional)
                  </label>
                  <input
                    type="text"
                    placeholder="Ej: 46V, 040, NH731P..."
                    value={paintCode}
                    onChange={(e) => setPaintCode(e.target.value)}
                    className="w-full h-11 px-4 rounded-[12px] bg-[#1c1c1f] border border-[#2a2a2e] text-[#f4f4f5] text-sm focus:outline-none focus:border-[#e31b23]"
                  />
                  <p className="text-[10px] text-[#5e5e66] mt-1">
                    En la etiqueta del marco de la puerta del conductor. ¿No lo sabes? Déjalo vacío.
                  </p>
                </div>
              </div>

              {/* Actions */}
              <div className="flex items-center justify-between pt-6 border-t border-[#2a2a2e]">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="text-xs font-bold text-[#8c8c93] hover:text-white"
                >
                  Atrás
                </button>
                <button
                  type="button"
                  onClick={() => setStep(3)}
                  className="h-12 px-8 rounded-full font-bold text-xs uppercase tracking-wider text-white bg-[#e31b23] hover:bg-[#c4161d] transition-all"
                >
                  Continuar
                </button>
              </div>
            </div>
          )}

          {/* STEP 3: DATE & CONTACT & SUMMARY */}
          {step === 3 && !isSuccess && (
            <form onSubmit={handleSubmit} className="space-y-8 animate-in fade-in duration-300">
              <div>
                <h3 className="text-2xl sm:text-3xl font-extrabold text-[#f4f4f5] mb-2 tracking-tight">
                  ¿Cuándo puedes traerlo?
                </h3>
                <p className="text-xs text-[#8c8c93]">
                  La valoración es gratuita y dura unos 30 minutos en el taller de calle 9 Norte.
                </p>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                {/* Col 1: Date & Slots (5 cols) */}
                <div className="lg:col-span-5 space-y-5">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-[#8c8c93] mb-2">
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
                            className={`p-2.5 rounded-[12px] text-center border transition-all ${
                              isFull
                                ? "bg-[#101012] border-[#2a2a2e] text-[#5e5e66] opacity-40 line-through cursor-not-allowed"
                                : isSelected
                                ? "bg-[#e31b23] border-[#e31b23] text-white shadow-md shadow-[#e31b23]/30"
                                : "bg-[#1c1c1f] border-[#2a2a2e] text-[#f4f4f5] hover:border-[#3a3a40]"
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
                    <label className="block text-xs font-bold uppercase tracking-wider text-[#8c8c93] mb-2">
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
                                ? "bg-white text-[#0b0b0c] border-white shadow-sm"
                                : "bg-[#1c1c1f] border-[#2a2a2e] text-[#f4f4f5] hover:border-[#3a3a40]"
                            }`}
                          >
                            {time}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* Col 2: Contact Form (4 cols) */}
                <div className="lg:col-span-4 space-y-4">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-[#8c8c93] mb-1.5">
                      Nombre completo *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="Tu nombre y apellido"
                      value={clientName}
                      onChange={(e) => setClientName(e.target.value)}
                      className="w-full h-10 px-3.5 rounded-[12px] bg-[#1c1c1f] border border-[#2a2a2e] text-[#f4f4f5] text-sm focus:outline-none focus:border-[#e31b23]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-[#8c8c93] mb-1.5">
                      Teléfono WhatsApp *
                    </label>
                    <input
                      type="tel"
                      required
                      placeholder="+56 9 1234 5678"
                      value={clientPhone}
                      onChange={(e) => setClientPhone(e.target.value)}
                      className="w-full h-10 px-3.5 rounded-[12px] bg-[#1c1c1f] border border-[#2a2a2e] text-[#f4f4f5] text-sm focus:outline-none focus:border-[#e31b23]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-[#8c8c93] mb-1.5">
                      Correo electrónico (Opcional)
                    </label>
                    <input
                      type="email"
                      placeholder="tu@correo.cl"
                      value={clientEmail}
                      onChange={(e) => setClientEmail(e.target.value)}
                      className="w-full h-10 px-3.5 rounded-[12px] bg-[#1c1c1f] border border-[#2a2a2e] text-[#f4f4f5] text-sm focus:outline-none focus:border-[#e31b23]"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold uppercase tracking-wider text-[#8c8c93] mb-1.5">
                      ¿Cómo te contactamos?
                    </label>
                    <div className="grid grid-cols-3 gap-1.5 p-1 rounded-full bg-[#1c1c1f] border border-[#2a2a2e]">
                      {[
                        { id: "whatsapp", label: "WhatsApp" },
                        { id: "llamada", label: "Llamada" },
                        { id: "correo", label: "Correo" },
                      ].map((m) => (
                        <button
                          key={m.id}
                          type="button"
                          onClick={() => setContactMethod(m.id as any)}
                          className={`py-1 rounded-full text-[11px] font-semibold transition-all ${
                            contactMethod === m.id
                              ? "bg-white text-[#0b0b0c] shadow-sm"
                              : "text-[#8c8c93]"
                          }`}
                        >
                          {m.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Col 3: Summary Card (3 cols) */}
                <div className="lg:col-span-3 rounded-[16px] bg-[#1c1c1f] border border-[#3a3a40] p-5 space-y-4">
                  <h4 className="text-sm font-bold uppercase tracking-wider text-white border-b border-[#2a2a2e] pb-2">
                    Tu reserva
                  </h4>

                  <div className="space-y-3 text-xs">
                    <div>
                      <span className="text-[10px] uppercase font-bold text-[#8c8c93] block">
                        DÓNDE
                      </span>
                      <span className="font-semibold text-white">Calle 9 Norte #1020, Talca</span>
                    </div>

                    <div>
                      <span className="text-[10px] uppercase font-bold text-[#8c8c93] block">
                        DAÑOS
                      </span>
                      <span className="font-medium text-white">
                        {selectedParts.length > 0 ? selectedParts.join(", ") : "Inspección general"}
                      </span>
                    </div>

                    <div>
                      <span className="text-[10px] uppercase font-bold text-[#8c8c93] block">
                        VEHÍCULO
                      </span>
                      <span className="font-semibold text-white">
                        {make || "Vehículo"} {model} {plate && `(${plate})`}
                      </span>
                    </div>

                    <div>
                      <span className="text-[10px] uppercase font-bold text-[#8c8c93] block">
                        CUÁNDO
                      </span>
                      <span className="font-bold text-[#e31b23]">
                        {selectedDate} a las {selectedTime} hrs
                      </span>
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full h-12 rounded-full font-bold text-xs uppercase tracking-wider text-white bg-[#e31b23] hover:bg-[#c4161d] transition-all shadow-lg shadow-[#e31b23]/30 disabled:opacity-50"
                  >
                    {isSubmitting ? "Confirmando..." : "Confirmar valoración"}
                  </button>
                </div>
              </div>

              {/* Bottom Nav */}
              <div className="flex items-center justify-between pt-4 border-t border-[#2a2a2e]">
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  className="text-xs font-bold text-[#8c8c93] hover:text-white"
                >
                  Atrás
                </button>
              </div>
            </form>
          )}

          {/* SUCCESS MESSAGE */}
          {isSuccess && (
            <div className="text-center py-10 space-y-6 animate-in zoom-in-95 duration-300">
              <div className="w-16 h-16 rounded-full bg-[#e31b23]/20 border border-[#e31b23] text-[#e31b23] flex items-center justify-center mx-auto">
                <Check className="w-8 h-8" />
              </div>

              <div>
                <h3 className="text-3xl font-extrabold text-white">¡Valoración confirmada!</h3>
                <p className="text-sm text-[#8c8c93] mt-1 max-w-md mx-auto">
                  Te esperamos el <strong>{selectedDate}</strong> a las <strong>{selectedTime} hrs</strong> en calle 9 Norte #1020, Talca.
                </p>
              </div>

              <div className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-3">
                <a
                  href={`https://wa.me/56958400000?text=${encodeURIComponent(
                    `Hola Quality Maule, acabo de reservar una valoración para mi vehículo ${make} ${model} (Patente: ${plate}) para el ${selectedDate} a las ${selectedTime} hrs. Mi nombre es ${clientName}.`
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="h-11 px-6 rounded-full font-bold text-xs text-white bg-[#e31b23] hover:bg-[#c4161d] flex items-center justify-center gap-2 shadow-lg shadow-[#e31b23]/30"
                >
                  Enviar confirmación a WhatsApp Taller
                </a>
                <button
                  onClick={() => {
                    setIsSuccess(false);
                    setStep(1);
                  }}
                  className="h-11 px-6 rounded-full font-semibold text-xs text-[#8c8c93] hover:text-white"
                >
                  Nueva valoración
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
