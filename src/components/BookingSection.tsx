"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Calendar as CalendarIcon,
  Clock,
  Car,
  User,
  Phone,
  CheckCircle2,
  AlertCircle,
  ArrowRight,
  ShieldCheck,
  CalendarCheck,
} from "lucide-react";

interface TimeSlot {
  time: string;
  status: "available" | "limited" | "booked";
  capacityText: string;
}

const mockSlots: Record<string, TimeSlot[]> = {
  // Morning & Afternoon workshop receiving windows
  default: [
    { time: "08:30", status: "available", capacityText: "2 boxes libres" },
    { time: "10:00", status: "limited", capacityText: "Último cupo" },
    { time: "11:30", status: "booked", capacityText: "Ocupado" },
    { time: "14:30", status: "available", capacityText: "3 boxes libres" },
    { time: "16:00", status: "available", capacityText: "1 box libre" },
    { time: "17:30", status: "booked", capacityText: "Ocupado" },
  ],
};

const serviceOptions = [
  { id: "desabolladura", name: "Desabolladura & Pintura al Horno", duration: "Evaluación 30 min" },
  { id: "mantencion", name: "Mantención por Pauta / Kilometraje", duration: "1.5 a 3 hrs" },
  { id: "frenos", name: "Revisión & Cambio de Frenos", duration: "1 a 2 hrs" },
  { id: "escaner", name: "Diagnóstico Computarizado Escáner", duration: "45 min" },
  { id: "detailing", name: "Pulido & Sellado Cerámico", duration: "Evaluación 20 min" },
  { id: "otro", name: "Otro Servicio / Inspección General", duration: "30 min" },
];

interface DayOption {
  iso: string;
  dayName: string;
  dayNum: number;
  monthName: string;
}

export function BookingSection() {
  const [step, setStep] = useState<1 | 2 | 3>(1);

  // Form State
  const [selectedService, setSelectedService] = useState(serviceOptions[0].id);
  const [selectedDate, setSelectedDate] = useState("2026-11-27");
  const [selectedTime, setSelectedTime] = useState<string>("08:30");
  const [plateNumber, setPlateNumber] = useState("");
  const [vehicleModel, setVehicleModel] = useState("");
  const [clientName, setClientName] = useState("");
  const [clientPhone, setClientPhone] = useState("");
  const [notes, setNotes] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isBooked, setIsBooked] = useState(false);
  const [availableDays, setAvailableDays] = useState<DayOption[]>([
    { iso: "2026-11-27", dayName: "Vie", dayNum: 27, monthName: "Nov" },
    { iso: "2026-11-28", dayName: "Sáb", dayNum: 28, monthName: "Nov" },
    { iso: "2026-11-30", dayName: "Lun", dayNum: 30, monthName: "Nov" },
    { iso: "2026-12-01", dayName: "Mar", dayNum: 1, monthName: "Dic" },
    { iso: "2026-12-02", dayName: "Mié", dayNum: 2, monthName: "Dic" },
    { iso: "2026-12-03", dayName: "Jue", dayNum: 3, monthName: "Dic" },
  ]);

  // Set real upcoming dates on mount in client
  useEffect(() => {
    const days: DayOption[] = [];
    const now = new Date();
    for (let i = 1; days.length < 6 && i <= 10; i++) {
      const d = new Date(now);
      d.setDate(now.getDate() + i);
      if (d.getDay() !== 0) {
        // Skip Sundays
        days.push({
          iso: d.toISOString().split("T")[0],
          dayName: d.toLocaleDateString("es-CL", { weekday: "short" }),
          dayNum: d.getDate(),
          monthName: d.toLocaleDateString("es-CL", { month: "short" }),
        });
      }
    }
    if (days.length > 0) {
      setAvailableDays(days);
      setSelectedDate(days[0].iso);
    }
  }, []);

  const slots = mockSlots.default;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    // Simulate Server Action / API call
    setTimeout(() => {
      setIsSubmitting(false);
      setIsBooked(true);
      setStep(3);
    }, 800);
  };

  const selectedServiceName = serviceOptions.find((s) => s.id === selectedService)?.name;

  return (
    <section id="reservas" className="py-24 relative bg-[#090b0e] border-t border-white/5">
      {/* Background glow */}
      <div className="absolute top-1/3 right-1/4 w-[500px] h-[300px] bg-blue-600/10 blur-[130px] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-14">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-400 text-xs font-semibold uppercase tracking-wider mb-3">
            <CalendarCheck className="h-3.5 w-3.5" />
            <span>Agenda Inteligente · QM Talca</span>
          </div>
          <h2 className="text-3xl sm:text-5xl font-black tracking-tight text-white">
            AGENDA TU INGRESO AL TALLER
          </h2>
          <p className="mt-3 text-zinc-400 text-sm sm:text-base">
            Consulta los bloques disponibles en tiempo real para evitar esperas y asegurar tu
            elevador o box de recepción en calle 9 Norte.
          </p>
        </div>

        {/* Wizard Container */}
        <div className="max-w-4xl mx-auto rounded-3xl bg-[#0f141d] border border-white/10 shadow-2xl overflow-hidden">
          {/* Progress Indicator */}
          <div className="grid grid-cols-3 border-b border-white/10 bg-black/20 text-xs font-semibold">
            <div
              className={`p-4 text-center border-r border-white/10 flex items-center justify-center gap-2 ${
                step >= 1 ? "text-blue-400 bg-blue-500/5" : "text-zinc-500"
              }`}
            >
              <span className="w-5 h-5 rounded-full bg-blue-500/20 flex items-center justify-center text-[11px] font-bold">
                1
              </span>
              <span className="hidden sm:inline">Servicio y Horario</span>
            </div>
            <div
              className={`p-4 text-center border-r border-white/10 flex items-center justify-center gap-2 ${
                step >= 2 ? "text-blue-400 bg-blue-500/5" : "text-zinc-500"
              }`}
            >
              <span className="w-5 h-5 rounded-full bg-blue-500/20 flex items-center justify-center text-[11px] font-bold">
                2
              </span>
              <span className="hidden sm:inline">Vehículo y Contacto</span>
            </div>
            <div
              className={`p-4 text-center flex items-center justify-center gap-2 ${
                step === 3 ? "text-emerald-400 bg-emerald-500/5" : "text-zinc-500"
              }`}
            >
              <span className="w-5 h-5 rounded-full bg-emerald-500/20 flex items-center justify-center text-[11px] font-bold">
                3
              </span>
              <span className="hidden sm:inline">Confirmación</span>
            </div>
          </div>

          <div className="p-6 sm:p-10">
            {/* STEP 1: Service and Calendar Slot */}
            {step === 1 && (
              <motion.div
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                className="space-y-8"
              >
                {/* Select Service */}
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-zinc-300 mb-3">
                    1. Selecciona el Servicio Requerido
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                    {serviceOptions.map((s) => (
                      <button
                        type="button"
                        key={s.id}
                        onClick={() => setSelectedService(s.id)}
                        className={`p-3.5 rounded-xl text-left border transition-all ${
                          selectedService === s.id
                            ? "bg-blue-600/15 border-blue-500 text-white shadow-md shadow-blue-500/20"
                            : "bg-white/[0.02] border-white/5 text-zinc-300 hover:border-white/20"
                        }`}
                      >
                        <p className="text-xs font-bold">{s.name}</p>
                        <p className="text-[11px] text-zinc-400 mt-1">{s.duration}</p>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Select Date (Horizontal Date Picker) */}
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-zinc-300 mb-3">
                    2. Selecciona Fecha de Ingreso
                  </label>
                  <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                    {availableDays.map((d) => {
                      const isSelected = selectedDate === d.iso;

                      return (
                        <button
                          type="button"
                          key={d.iso}
                          onClick={() => setSelectedDate(d.iso)}
                          className={`p-3 rounded-xl text-center border transition-all ${
                            isSelected
                              ? "bg-blue-600 text-white border-blue-400 shadow-lg shadow-blue-600/30"
                              : "bg-white/[0.02] border-white/5 text-zinc-300 hover:border-white/20"
                          }`}
                        >
                          <p className="text-[10px] uppercase font-bold tracking-wider opacity-80">
                            {d.dayName}
                          </p>
                          <p className="text-lg font-black my-0.5">{d.dayNum}</p>
                          <p className="text-[10px] uppercase tracking-wider opacity-80">
                            {d.monthName}
                          </p>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Available Hours / Time Slots with Live Occupancy */}
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <label className="text-xs font-bold uppercase tracking-wider text-zinc-300">
                      3. Horarios Disponibles para esta Fecha
                    </label>
                    <div className="flex items-center gap-3 text-[11px] text-zinc-400">
                      <span className="flex items-center gap-1">
                        <span className="w-2 h-2 rounded-full bg-emerald-400" /> Libre
                      </span>
                      <span className="flex items-center gap-1">
                        <span className="w-2 h-2 rounded-full bg-amber-400" /> Último Cupo
                      </span>
                      <span className="flex items-center gap-1">
                        <span className="w-2 h-2 rounded-full bg-rose-500" /> Ocupado
                      </span>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-2.5">
                    {slots.map((slot) => {
                      const isBookedSlot = slot.status === "booked";
                      const isSelected = selectedTime === slot.time && !isBookedSlot;

                      return (
                        <button
                          type="button"
                          key={slot.time}
                          disabled={isBookedSlot}
                          onClick={() => setSelectedTime(slot.time)}
                          className={`p-3 rounded-xl border text-center transition-all ${
                            isBookedSlot
                              ? "bg-rose-950/20 border-rose-900/30 text-zinc-500 opacity-50 cursor-not-allowed"
                              : isSelected
                              ? "bg-blue-600 border-blue-400 text-white shadow-lg shadow-blue-600/30"
                              : "bg-white/[0.02] border-white/5 text-zinc-300 hover:border-white/20"
                          }`}
                        >
                          <p className="text-sm font-black">{slot.time} hrs</p>
                          <p
                            className={`text-[10px] font-bold mt-1 ${
                              slot.status === "available"
                                ? isSelected
                                  ? "text-blue-100"
                                  : "text-emerald-400"
                                : slot.status === "limited"
                                ? isSelected
                                  ? "text-amber-200"
                                  : "text-amber-400"
                                : "text-rose-500"
                            }`}
                          >
                            {slot.capacityText}
                          </p>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="flex justify-end pt-4">
                  <button
                    type="button"
                    onClick={() => setStep(2)}
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-xl font-bold text-xs text-white bg-blue-600 hover:bg-blue-500 shadow-lg shadow-blue-600/30 transition-all"
                  >
                    <span>Continuar con Datos del Vehículo</span>
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              </motion.div>
            )}

            {/* STEP 2: Vehicle & Contact Info */}
            {step === 2 && (
              <motion.form
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                onSubmit={handleSubmit}
                className="space-y-6"
              >
                <div className="p-4 rounded-xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-between">
                  <div>
                    <p className="text-xs font-bold text-white">Servicio: {selectedServiceName}</p>
                    <p className="text-xs text-zinc-400">
                      Fecha: {selectedDate} a las {selectedTime} hrs
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setStep(1)}
                    className="text-xs font-bold text-blue-400 hover:underline"
                  >
                    Cambiar horario
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Patente Chilena */}
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-zinc-300 mb-1.5">
                      Patente del Vehículo *
                    </label>
                    <div className="relative">
                      <input
                        type="text"
                        required
                        maxLength={8}
                        placeholder="ABCD12 o AB1234"
                        value={plateNumber}
                        onChange={(e) => setPlateNumber(e.target.value.toUpperCase())}
                        className="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white font-mono font-bold tracking-wider placeholder:text-zinc-500 focus:outline-none focus:border-blue-500"
                      />
                      <Car className="h-4 w-4 text-zinc-400 absolute right-3.5 top-3" />
                    </div>
                  </div>

                  {/* Marca y Modelo */}
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-zinc-300 mb-1.5">
                      Marca, Modelo y Año *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="Ej: Toyota Hilux 2022"
                      value={vehicleModel}
                      onChange={(e) => setVehicleModel(e.target.value)}
                      className="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white placeholder:text-zinc-500 focus:outline-none focus:border-blue-500 text-sm"
                    />
                  </div>

                  {/* Nombre */}
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-zinc-300 mb-1.5">
                      Nombre y Apellido *
                    </label>
                    <div className="relative">
                      <input
                        type="text"
                        required
                        placeholder="Tu nombre completo"
                        value={clientName}
                        onChange={(e) => setClientName(e.target.value)}
                        className="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white placeholder:text-zinc-500 focus:outline-none focus:border-blue-500 text-sm"
                      />
                      <User className="h-4 w-4 text-zinc-400 absolute right-3.5 top-3" />
                    </div>
                  </div>

                  {/* Teléfono WhatsApp */}
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-zinc-300 mb-1.5">
                      Teléfono WhatsApp (+56 9...) *
                    </label>
                    <div className="relative">
                      <input
                        type="tel"
                        required
                        placeholder="+56 9 1234 5678"
                        value={clientPhone}
                        onChange={(e) => setClientPhone(e.target.value)}
                        className="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white placeholder:text-zinc-500 focus:outline-none focus:border-blue-500 text-sm"
                      />
                      <Phone className="h-4 w-4 text-zinc-400 absolute right-3.5 top-3" />
                    </div>
                  </div>
                </div>

                {/* Notas / Observaciones */}
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-zinc-300 mb-1.5">
                    Detalles del daño o requerimiento (Opcional)
                  </label>
                  <textarea
                    rows={3}
                    placeholder="Describe si tiene abolladura, rayones, ruidos o detalles específicos que debamos revisar..."
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white placeholder:text-zinc-500 focus:outline-none focus:border-blue-500 text-sm"
                  />
                </div>

                {/* Actions */}
                <div className="flex items-center justify-between pt-2">
                  <button
                    type="button"
                    onClick={() => setStep(1)}
                    className="text-xs font-bold text-zinc-400 hover:text-white"
                  >
                    Volver a fecha y horario
                  </button>

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="inline-flex items-center gap-2 px-7 py-3 rounded-xl font-bold text-xs text-white bg-emerald-600 hover:bg-emerald-500 shadow-lg shadow-emerald-600/30 transition-all disabled:opacity-50"
                  >
                    <CalendarCheck className="h-4 w-4" />
                    <span>{isSubmitting ? "Confirmando Cita..." : "Confirmar Reserva"}</span>
                  </button>
                </div>
              </motion.form>
            )}

            {/* STEP 3: Success Confirmation */}
            {step === 3 && (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="text-center py-6 space-y-6"
              >
                <div className="w-16 h-16 rounded-full bg-emerald-500/20 border border-emerald-500/40 text-emerald-400 flex items-center justify-center mx-auto shadow-xl shadow-emerald-500/20">
                  <CheckCircle2 className="h-8 w-8" />
                </div>

                <div>
                  <h3 className="text-2xl font-black text-white">¡Cita Agendada con Éxito!</h3>
                  <p className="text-zinc-400 text-sm mt-1 max-w-md mx-auto">
                    Hemos reservado tu horario en Quality Maule SpA. Te esperamos en calle 9 Norte
                    #1020, Talca.
                  </p>
                </div>

                {/* Voucher Box */}
                <div className="max-w-md mx-auto p-5 rounded-2xl bg-white/[0.02] border border-white/10 text-left space-y-2 text-xs">
                  <div className="flex justify-between border-b border-white/5 pb-2">
                    <span className="text-zinc-400">Patente:</span>
                    <span className="font-mono font-bold text-white">{plateNumber}</span>
                  </div>
                  <div className="flex justify-between border-b border-white/5 pb-2">
                    <span className="text-zinc-400">Vehículo:</span>
                    <span className="font-bold text-white">{vehicleModel}</span>
                  </div>
                  <div className="flex justify-between border-b border-white/5 pb-2">
                    <span className="text-zinc-400">Servicio:</span>
                    <span className="font-bold text-white">{selectedServiceName}</span>
                  </div>
                  <div className="flex justify-between border-b border-white/5 pb-2">
                    <span className="text-zinc-400">Fecha y Hora:</span>
                    <span className="font-bold text-emerald-400">
                      {selectedDate} · {selectedTime} hrs
                    </span>
                  </div>
                  <div className="flex justify-between pt-1">
                    <span className="text-zinc-400">Cliente:</span>
                    <span className="font-bold text-white">{clientName}</span>
                  </div>
                </div>

                {/* WhatsApp Direct Confirmation Button */}
                <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
                  <a
                    href={`https://wa.me/56900000000?text=${encodeURIComponent(
                      `Hola Quality Maule SpA, acabo de agendar una cita para mi vehículo ${vehicleModel} (Patente: ${plateNumber}) el ${selectedDate} a las ${selectedTime} hrs para ${selectedServiceName}. Mi nombre es ${clientName}.`
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-xl font-bold text-xs text-white bg-emerald-600 hover:bg-emerald-500 shadow-lg shadow-emerald-600/30 transition-all"
                  >
                    <span>Enviar comprobante a WhatsApp Taller</span>
                  </a>

                  <button
                    onClick={() => {
                      setStep(1);
                      setIsBooked(false);
                    }}
                    className="px-5 py-3 rounded-xl font-bold text-xs text-zinc-400 hover:text-white"
                  >
                    Agendar otra hora
                  </button>
                </div>
              </motion.div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
