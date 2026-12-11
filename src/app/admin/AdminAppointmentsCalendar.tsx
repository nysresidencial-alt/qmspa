"use client";

import { useState, useMemo, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ChevronLeft,
  ChevronRight,
  Calendar as CalendarIcon,
  Clock,
  Phone,
  Trash2,
  Car,
  Wrench,
  User,
  Sparkles,
} from "lucide-react";
import { formatCLP } from "@/lib/defaultServices";

export interface AdminAppointmentItem {
  id: string;
  bookingCode?: string | null;
  clientName: string;
  clientPhone: string;
  clientEmail?: string | null;
  contactMethod?: string | null;
  plateNumber: string;
  brandModel?: string | null;
  year?: string | null;
  color?: string | null;
  mileage?: string | null;
  selectedParts?: string | null;
  date: string | Date;
  status: "PENDING" | "CONFIRMED" | "ARRIVED" | "COMPLETED" | "NO_SHOW" | "CANCELLED";
  notes?: string | null;
  estimatedPrice?: number | null;
  estimatedDuration?: string | null;
  service?: {
    name?: string;
    category?: string;
    priceFrom?: number | null;
    durationLabel?: string | null;
  } | null;
}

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

const STATUS_BADGE: Record<
  AdminAppointmentItem["status"],
  { label: string; dot: string; pill: string }
> = {
  PENDING: {
    label: "Pendiente",
    dot: "bg-amber-400",
    pill: "bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300 border-amber-200 dark:border-amber-800",
  },
  CONFIRMED: {
    label: "Confirmada",
    dot: "bg-[#009fe3]",
    pill: "bg-[#e0f2fe] text-[#0369a1] dark:bg-[#009fe3]/20 dark:text-[#38bdf8] border-[#009fe3]/30",
  },
  ARRIVED: {
    label: "Llegó / En taller",
    dot: "bg-emerald-500",
    pill: "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800",
  },
  COMPLETED: {
    label: "Completada",
    dot: "bg-emerald-600",
    pill: "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800",
  },
  NO_SHOW: {
    label: "No asistió",
    dot: "bg-red-500",
    pill: "bg-red-100 text-red-700 dark:bg-red-950/60 dark:text-red-300 border-red-200 dark:border-red-800",
  },
  CANCELLED: {
    label: "Cancelada",
    dot: "bg-slate-400",
    pill: "bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400 border-slate-200 dark:border-slate-700",
  },
};

function toChileIsoAndTime(dateVal: string | Date): { iso: string; time: string } {
  const dt = new Date(dateVal);
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Santiago",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).formatToParts(dt);
  const get = (t: string) => parts.find((p) => p.type === t)?.value || "00";
  const iso = `${get("year")}-${get("month")}-${get("day")}`;
  const hour = get("hour") === "24" ? "00" : get("hour");
  return { iso, time: `${hour}:${get("minute")}` };
}

function getTodayChile(): { iso: string; year: number; month: number } {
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

interface AdminAppointmentsCalendarProps {
  appointments: AdminAppointmentItem[];
  onStatusChange: (id: string, status: AdminAppointmentItem["status"]) => void;
  onDelete: (id: string) => void;
}

export function AdminAppointmentsCalendar({
  appointments,
  onStatusChange,
  onDelete,
}: AdminAppointmentsCalendarProps) {
  const [todayIso, setTodayIso] = useState("2026-12-01");
  const [calYear, setCalYear] = useState(2026);
  const [calMonth, setCalMonth] = useState(12); // 1-12
  const [monthDir, setMonthDir] = useState(1);
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const dayViewRef = useRef<HTMLDivElement>(null);

  const handleSelectDay = (iso: string) => {
    setSelectedDate(iso);
    if (typeof window !== "undefined" && window.innerWidth < 1024) {
      setTimeout(() => {
        dayViewRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
      }, 90);
    }
  };

  // Group appointments by Chile YYYY-MM-DD and sort each day chronologically
  const appointmentsByDay = useMemo(() => {
    const map: Record<string, Array<AdminAppointmentItem & { _time: string }>> = {};
    for (const app of appointments) {
      const { iso, time } = toChileIsoAndTime(app.date);
      if (!map[iso]) map[iso] = [];
      map[iso].push({ ...app, _time: time });
    }
    for (const iso of Object.keys(map)) {
      map[iso].sort((a, b) => a._time.localeCompare(b._time));
    }
    return map;
  }, [appointments]);

  // Initialize today on mount and smart-select today or nearest booked day
  useEffect(() => {
    const today = getTodayChile();
    setTodayIso(today.iso);
    setCalYear(today.year);
    setCalMonth(today.month);

    if (!selectedDate) {
      if (appointmentsByDay[today.iso]?.length) {
        setSelectedDate(today.iso);
      } else {
        // Pick closest upcoming booked day if available, otherwise today
        const upcoming = Object.keys(appointmentsByDay)
          .filter((iso) => iso >= today.iso)
          .sort();
        if (upcoming.length > 0) {
          const [uy, um] = upcoming[0].split("-").map(Number);
          setCalYear(uy);
          setCalMonth(um);
          setSelectedDate(upcoming[0]);
        } else {
          setSelectedDate(today.iso);
        }
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [appointments.length]);

  const handlePrevMonth = () => {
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

  const handleJumpToday = () => {
    const today = getTodayChile();
    setMonthDir(1);
    setCalYear(today.year);
    setCalMonth(today.month);
    setSelectedDate(today.iso);
  };

  // Build calendar cells (Mon-first)
  const calendarCells = useMemo(() => {
    const firstDay = new Date(calYear, calMonth - 1, 1);
    const daysInMonth = new Date(calYear, calMonth, 0).getDate();
    const startOffset = (firstDay.getDay() + 6) % 7;

    const cells: Array<{
      day: number | null;
      iso: string | null;
      isSunday: boolean;
      isToday: boolean;
    }> = [];

    for (let i = 0; i < startOffset; i++) {
      cells.push({ day: null, iso: null, isSunday: false, isToday: false });
    }
    for (let d = 1; d <= daysInMonth; d++) {
      const iso = `${calYear}-${String(calMonth).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
      const dow = new Date(calYear, calMonth - 1, d).getDay();
      cells.push({
        day: d,
        iso,
        isSunday: dow === 0,
        isToday: iso === todayIso,
      });
    }
    return cells;
  }, [calYear, calMonth, todayIso]);

  const monthTotalCount = useMemo(() => {
    const prefix = `${calYear}-${String(calMonth).padStart(2, "0")}-`;
    return Object.entries(appointmentsByDay)
      .filter(([iso]) => iso.startsWith(prefix))
      .reduce((acc, [, list]) => acc + list.length, 0);
  }, [appointmentsByDay, calYear, calMonth]);

  const selectedDayAppointments = selectedDate ? appointmentsByDay[selectedDate] || [] : [];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* LEFT: Interactive Month Calendar (7 cols) */}
      <div className="lg:col-span-7 rounded-[20px] sm:rounded-[24px] bg-[#f8fafc] dark:bg-[#101620] border border-[#e2e8f0] dark:border-[#1e293b] p-3.5 sm:p-6 shadow-sm">
        {/* Month Header */}
        <div className="flex items-center justify-between gap-2 sm:gap-3 mb-4 sm:mb-5">
          <div>
            <span className="text-[10px] font-black uppercase tracking-widest text-[#009fe3] block">
              AGENDA MENSUAL · {monthTotalCount}{" "}
              {monthTotalCount === 1 ? "RESERVA" : "RESERVAS"}
            </span>
            <h3 className="text-lg sm:text-xl font-black text-[#0f172a] dark:text-white">
              {MONTH_NAMES_ES[calMonth - 1]} {calYear}
            </h3>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2">
            <button
              type="button"
              onClick={handleJumpToday}
              className="h-8 sm:h-9 px-3 sm:px-3.5 rounded-full text-xs font-bold bg-white dark:bg-[#161e2c] border border-slate-200 dark:border-slate-700 text-[#334155] dark:text-slate-300 hover:border-[#009fe3] hover:text-[#009fe3] transition-colors"
            >
              Hoy
            </button>
            <button
              type="button"
              onClick={handlePrevMonth}
              aria-label="Mes anterior"
              className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-white dark:bg-[#161e2c] border border-slate-200 dark:border-slate-700 flex items-center justify-center text-[#334155] dark:text-slate-300 hover:border-[#009fe3] hover:text-[#009fe3] transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={handleNextMonth}
              aria-label="Mes siguiente"
              className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-white dark:bg-[#161e2c] border border-slate-200 dark:border-slate-700 flex items-center justify-center text-[#334155] dark:text-slate-300 hover:border-[#009fe3] hover:text-[#009fe3] transition-colors"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Weekday Headers */}
        <div className="grid grid-cols-7 gap-1 sm:gap-1.5 text-center mb-1.5 sm:mb-2">
          {WEEKDAY_HEADERS.map((wd, idx) => (
            <span
              key={wd}
              className={`text-[10px] sm:text-[11px] font-bold uppercase tracking-wider py-1 ${
                idx === 6 ? "text-slate-400" : "text-[#64748b] dark:text-[#94a3b8]"
              }`}
            >
              {wd}
            </span>
          ))}
        </div>

        {/* Animated Month Grid */}
        <AnimatePresence mode="wait">
          <motion.div
            key={`${calYear}-${calMonth}`}
            initial={{ opacity: 0, x: monthDir * 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: monthDir * -20 }}
            transition={{ duration: 0.22 }}
            className="grid grid-cols-7 gap-1 sm:gap-2"
          >
            {calendarCells.map((cell, idx) => {
              if (!cell.day || !cell.iso) {
                return <div key={`empty-${idx}`} className="aspect-square" />;
              }

              const dayApps = appointmentsByDay[cell.iso] || [];
              const count = dayApps.length;
              const hasApps = count > 0;
              const hasPending = dayApps.some((a) => a.status === "PENDING");
              const isSelected = selectedDate === cell.iso;

              return (
                <motion.button
                  key={cell.iso}
                  type="button"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => handleSelectDay(cell.iso!)}
                  className={`relative aspect-square min-h-[44px] rounded-xl sm:rounded-2xl flex flex-col items-center justify-center p-0.5 sm:p-1 border-2 transition-all ${
                    isSelected
                      ? "bg-[#009fe3] border-[#009fe3] text-white shadow-lg shadow-[#009fe3]/35"
                      : hasApps
                      ? "bg-[#009fe3]/[0.08] dark:bg-[#009fe3]/15 border-[#009fe3]/45 text-[#0f172a] dark:text-white hover:border-[#009fe3]"
                      : cell.isSunday
                      ? "bg-transparent border-transparent text-slate-400 dark:text-slate-600 hover:bg-slate-100/70 dark:hover:bg-slate-800/40"
                      : "bg-white dark:bg-[#161e2c] border-slate-200 dark:border-slate-800 text-[#0f172a] dark:text-[#f8fafc] hover:border-[#009fe3]/60"
                  }`}
                >
                  {/* Day Number */}
                  <span className="text-xs sm:text-sm font-black leading-none">
                    {cell.day}
                  </span>

                  {/* Today tiny indicator */}
                  {cell.isToday && !isSelected && (
                    <span
                      title="Hoy"
                      className="absolute top-1 left-1 sm:top-1.5 sm:left-1.5 w-1.5 h-1.5 rounded-full bg-[#009fe3]"
                    />
                  )}

                  {/* Reservation Markers: Compact badge on mobile, Full pill + dots on desktop */}
                  {hasApps && (
                    <>
                      {/* Mobile compact numeric badge */}
                      <span
                        className={`sm:hidden mt-1 min-w-[16px] h-[16px] px-1 rounded-full text-[9px] font-black flex items-center justify-center leading-none ${
                          isSelected
                            ? "bg-white text-[#009fe3]"
                            : hasPending
                            ? "bg-amber-400 text-[#0f172a]"
                            : "bg-[#009fe3] text-white"
                        }`}
                      >
                        {count}
                      </span>

                      {/* Desktop full pill + status dots */}
                      <span
                        className={`hidden sm:inline-block mt-1 px-1.5 py-[1px] rounded-full text-[10px] font-black leading-tight ${
                          isSelected
                            ? "bg-white text-[#009fe3]"
                            : hasPending
                            ? "bg-amber-400 text-[#0f172a]"
                            : "bg-[#009fe3] text-white"
                        }`}
                      >
                        {count} {count === 1 ? "cita" : "citas"}
                      </span>

                      <div className="hidden sm:flex items-center gap-0.5 mt-0.5">
                        {dayApps.slice(0, 3).map((a) => (
                          <span
                            key={a.id}
                            className={`w-1.5 h-1.5 rounded-full ${
                              isSelected ? "bg-white/90" : STATUS_BADGE[a.status].dot
                            }`}
                          />
                        ))}
                      </div>
                    </>
                  )}
                </motion.button>
              );
            })}
          </motion.div>
        </AnimatePresence>

        {/* Calendar Legend */}
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 mt-4 sm:mt-5 pt-3.5 sm:pt-4 border-t border-slate-200 dark:border-slate-800 text-[11px] font-semibold text-[#64748b] dark:text-[#94a3b8]">
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-amber-400" />
            Pendientes
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-[#009fe3]" />
            Confirmadas
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
            Completadas
          </span>
        </div>
      </div>

      {/* RIGHT: Animated Day View Panel (5 cols) */}
      <div
        ref={dayViewRef}
        className="lg:col-span-5 rounded-[20px] sm:rounded-[24px] bg-white dark:bg-[#101620] border-2 border-[#e2e8f0] dark:border-[#1e293b] p-4 sm:p-6 shadow-sm min-h-[320px] sm:min-h-[440px] flex flex-col scroll-mt-28"
      >
        <AnimatePresence mode="wait">
          {!selectedDate ? (
            <motion.div
              key="empty-day"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="my-auto text-center py-12 space-y-3"
            >
              <div className="w-14 h-14 rounded-2xl bg-[#009fe3]/10 text-[#009fe3] flex items-center justify-center mx-auto">
                <CalendarIcon className="w-7 h-7" />
              </div>
              <h4 className="text-base font-black text-[#0f172a] dark:text-white">
                Selecciona un día en el calendario
              </h4>
              <p className="text-xs text-[#64748b] dark:text-[#94a3b8] max-w-xs mx-auto">
                Los días marcados en celeste o ámbar tienen reservas activas. Haz clic para gestionarlas.
              </p>
            </motion.div>
          ) : (
            <motion.div
              key={selectedDate}
              initial={{ opacity: 0, y: 14, scale: 0.985 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
              className="flex flex-col h-full space-y-4"
            >
              {/* Day Header */}
              <div className="pb-4 border-b border-slate-200 dark:border-slate-800 flex items-start justify-between gap-3">
                <div>
                  <span className="text-[10px] font-black uppercase tracking-widest text-[#009fe3] block mb-1">
                    VISTA DEL DÍA · RECEPCIÓN
                  </span>
                  <h4 className="text-base sm:text-lg font-black text-[#0f172a] dark:text-white leading-snug">
                    {formatLongDateEs(selectedDate)}
                  </h4>
                </div>
                <span className="px-3 py-1 rounded-full text-xs font-black bg-[#009fe3]/10 text-[#009fe3] border border-[#009fe3]/25 shrink-0">
                  {selectedDayAppointments.length}{" "}
                  {selectedDayAppointments.length === 1 ? "cita" : "citas"}
                </span>
              </div>

              {/* Appointments List for Selected Day */}
              {selectedDayAppointments.length === 0 ? (
                <div className="my-auto py-12 text-center space-y-2">
                  <div className="w-12 h-12 rounded-2xl bg-slate-100 dark:bg-slate-800/80 text-slate-400 flex items-center justify-center mx-auto">
                    <Sparkles className="w-6 h-6" />
                  </div>
                  <p className="text-sm font-bold text-[#0f172a] dark:text-white">
                    Sin reservas para este día
                  </p>
                  <p className="text-xs text-[#64748b] dark:text-[#94a3b8]">
                    Todos los horarios están disponibles en la agenda pública.
                  </p>
                </div>
              ) : (
                <div className="space-y-3.5 max-h-[560px] overflow-y-auto pr-1">
                  {selectedDayAppointments.map((app, idx) => {
                    const st = STATUS_BADGE[app.status];
                    return (
                      <motion.div
                        key={app.id}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: idx * 0.05 }}
                        className="rounded-[18px] bg-[#f8fafc] dark:bg-[#161e2c] border border-slate-200 dark:border-slate-800 p-4 space-y-3 hover:border-[#009fe3]/50 transition-colors"
                      >
                        {/* Top Row: Time + Code + Status Badge */}
                        <div className="flex items-center justify-between gap-2 flex-wrap">
                          <div className="flex items-center gap-2">
                            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#009fe3] text-white text-xs font-black">
                              <Clock className="w-3 h-3" />
                              <span>{app._time} hrs</span>
                            </span>
                            {app.bookingCode && (
                              <span className="font-mono font-black text-[11px] text-[#009fe3] bg-[#009fe3]/10 px-2 py-0.5 rounded border border-[#009fe3]/25">
                                {app.bookingCode}
                              </span>
                            )}
                          </div>
                          <span
                            className={`text-[10px] font-bold uppercase px-2.5 py-0.5 rounded-full border ${st.pill}`}
                          >
                            {st.label}
                          </span>
                        </div>

                        {/* Service & Estimate */}
                        <div className="space-y-1">
                          <div className="flex items-start gap-2">
                            <Wrench className="w-3.5 h-3.5 text-[#009fe3] mt-0.5 shrink-0" />
                            <div>
                              <p className="text-sm font-black text-[#0f172a] dark:text-white leading-snug">
                                {app.service?.name || "Servicio en taller"}
                              </p>
                              <p className="text-[11px] font-semibold text-[#009fe3]">
                                {formatCLP(app.estimatedPrice ?? app.service?.priceFrom)} ·{" "}
                                {app.estimatedDuration || app.service?.durationLabel || "60 min"}
                              </p>
                            </div>
                          </div>

                          {/* Vehicle & Plate */}
                          <div className="flex items-center gap-2 text-xs pt-1">
                            <Car className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                            <span className="font-mono font-bold text-[#009fe3] bg-[#e0f2fe] dark:bg-[#009fe3]/15 px-1.5 py-0.5 rounded border border-[#009fe3]/30 text-[11px]">
                              {app.plateNumber}
                            </span>
                            <span className="font-semibold text-[#0f172a] dark:text-white truncate">
                              {app.brandModel || "Vehículo"} {app.year ? `(${app.year})` : ""}
                            </span>
                          </div>

                          {/* Client Info */}
                          <div className="flex items-center gap-2 text-xs text-[#475569] dark:text-[#94a3b8]">
                            <User className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                            <span className="font-semibold text-[#0f172a] dark:text-white">
                              {app.clientName}
                            </span>
                            <span>·</span>
                            <span>{app.clientPhone}</span>
                          </div>

                          {/* Extra Notes / Parts / Mileage */}
                          {(app.mileage || app.selectedParts || app.notes) && (
                            <div className="mt-2 p-2.5 rounded-xl bg-white dark:bg-[#101620] border border-slate-200/80 dark:border-slate-800 text-[11px] text-[#475569] dark:text-[#94a3b8] space-y-0.5">
                              {app.mileage && (
                                <p>
                                  <strong className="text-[#0f172a] dark:text-white">Km:</strong>{" "}
                                  {app.mileage}
                                </p>
                              )}
                              {app.selectedParts && (
                                <p>
                                  <strong className="text-[#0f172a] dark:text-white">Zonas:</strong>{" "}
                                  {app.selectedParts}
                                </p>
                              )}
                              {app.notes && (
                                <p>
                                  <strong className="text-[#0f172a] dark:text-white">Nota:</strong>{" "}
                                  {app.notes}
                                </p>
                              )}
                            </div>
                          )}
                        </div>

                        {/* Receptionist Inline Actions */}
                        <div className="pt-2.5 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2">
                          <select
                            value={app.status}
                            onChange={(e) =>
                              onStatusChange(
                                app.id,
                                e.target.value as AdminAppointmentItem["status"]
                              )
                            }
                            className="h-8 bg-white dark:bg-[#101620] border border-slate-300 dark:border-slate-700 text-xs font-bold rounded-lg px-2.5 text-[#0f172a] dark:text-white focus:outline-none focus:border-[#009fe3]"
                          >
                            <option value="PENDING">Pendiente</option>
                            <option value="CONFIRMED">Confirmada</option>
                            <option value="COMPLETED">Completada</option>
                            <option value="CANCELLED">Cancelada</option>
                          </select>

                          <div className="flex items-center gap-1.5">
                            <a
                              href={`https://wa.me/${app.clientPhone.replace(/\D/g, "")}?text=${encodeURIComponent(
                                `Hola ${app.clientName}, te escribimos de Quality Maule SpA respecto a tu reserva ${
                                  app.bookingCode || ""
                                } del ${selectedDate} a las ${app._time} hrs.`
                              )}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1.5 h-8 px-3 rounded-full text-[11px] font-bold text-white bg-[#009fe3] hover:bg-[#0088c6] transition-colors"
                            >
                              <Phone className="w-3 h-3" />
                              <span>WhatsApp</span>
                            </a>
                            <button
                              type="button"
                              onClick={() => onDelete(app.id)}
                              className="p-1.5 rounded-lg text-slate-400 hover:text-red-500 hover:bg-white dark:hover:bg-slate-800 transition-colors"
                              title="Eliminar cita"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      </motion.div>
                    );
                  })}
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
