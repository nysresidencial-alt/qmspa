"use client";

import { useState, useMemo, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ChevronLeft,
  ChevronRight,
  Plus,
  Phone,
  MessageCircle,
  Check,
  CarFront,
  CheckCircle2,
  UserX,
  XCircle,
  Trash2,
  Search,
  Clock,
  X,
  Loader2,
  Calendar as CalendarIcon,
  Camera,
} from "lucide-react";
import {
  formatCLP,
  getDivisionGroup,
  getSlotsForDate,
  BOOKING_CATEGORIES,
} from "@/lib/defaultServices";
import { getDaySlots } from "@/app/actions/booking";
import { createReceptionAppointmentAction } from "@/app/actions/admin";

export type ReceptionStatus =
  | "PENDING"
  | "CONFIRMED"
  | "ARRIVED"
  | "COMPLETED"
  | "NO_SHOW"
  | "CANCELLED";

export interface ReceptionAppointment {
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
  status: ReceptionStatus;
  notes?: string | null;
  estimatedPrice?: number | null;
  estimatedDuration?: string | null;
  service?: {
    id?: string;
    name?: string;
    category?: string;
    priceFrom?: number | null;
    durationLabel?: string | null;
  } | null;
}

export interface ReceptionServiceOption {
  id: string;
  name: string;
  category: string;
  priceFrom?: number | null;
  durationLabel?: string | null;
  durationMin?: number;
  active?: boolean;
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

const WEEKDAYS_SHORT = ["L", "M", "X", "J", "V", "S", "D"];

const STATUS_META: Record<
  ReceptionStatus,
  { label: string; short: string; dot: string; badge: string }
> = {
  PENDING: {
    label: "Pendiente",
    short: "Pendiente",
    dot: "bg-[#009fe3]/55",
    badge:
      "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300 border-slate-200 dark:border-slate-700",
  },
  CONFIRMED: {
    label: "Confirmada",
    short: "Confirmada",
    dot: "bg-[#009fe3]",
    badge:
      "bg-[#009fe3]/10 text-[#0369a1] dark:text-[#38bdf8] border-[#009fe3]/25",
  },
  ARRIVED: {
    label: "Llegó / En taller",
    short: "En taller",
    dot: "bg-emerald-500",
    badge:
      "bg-emerald-500/12 text-emerald-700 dark:text-emerald-400 border-emerald-500/30",
  },
  COMPLETED: {
    label: "Completada",
    short: "Completada",
    dot: "bg-emerald-600",
    badge:
      "bg-emerald-600/15 text-emerald-800 dark:text-emerald-300 border-emerald-600/30",
  },
  NO_SHOW: {
    label: "No asistió",
    short: "No vino",
    dot: "bg-red-500",
    badge: "bg-red-500/10 text-red-600 dark:text-red-400 border-red-500/25",
  },
  CANCELLED: {
    label: "Cancelada",
    short: "Cancelada",
    dot: "bg-slate-400",
    badge:
      "bg-slate-100 text-slate-500 dark:bg-slate-800/80 dark:text-slate-400 border-slate-200 dark:border-slate-700",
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

function formatDayHeading(iso: string, todayIso: string): string {
  const [y, m, d] = iso.split("-").map(Number);
  if (!y || !m || !d) return iso;
  const dt = new Date(y, m - 1, d);
  const formatted = dt.toLocaleDateString("es-CL", {
    weekday: "long",
    day: "numeric",
    month: "long",
  });
  const cap = formatted.charAt(0).toUpperCase() + formatted.slice(1);
  return iso === todayIso ? `Hoy · ${cap}` : cap;
}

function buildWhatsAppLink(app: ReceptionAppointment): string {
  const digits = app.clientPhone.replace(/\D/g, "");
  const phone = digits.startsWith("56") ? digits : digits.length === 9 ? `56${digits}` : digits;
  const { iso, time } = toChileIsoAndTime(app.date);
  const [y, m, d] = iso.split("-");
  const msg = `Hola ${app.clientName}, te escribimos de Quality Maule SpA respecto a tu reserva ${
    app.bookingCode || ""
  } (${app.service?.name || "taller"}) para el ${d}-${m}-${y} a las ${time} hrs (patente ${
    app.plateNumber
  }).`;
  return `https://wa.me/${phone}?text=${encodeURIComponent(msg)}`;
}

interface AdminReceptionWorkspaceProps {
  appointments: ReceptionAppointment[];
  services: ReceptionServiceOption[];
  onStatusChange: (id: string, status: ReceptionStatus) => Promise<void> | void;
  onDelete: (id: string) => Promise<void> | void;
  onRefresh: () => Promise<void> | void;
  externalOpenCreateSignal?: number;
}

export function AdminReceptionWorkspace({
  appointments,
  services,
  onStatusChange,
  onDelete,
  onRefresh,
  externalOpenCreateSignal = 0,
}: AdminReceptionWorkspaceProps) {
  const [todayIso, setTodayIso] = useState("2026-12-11");
  const [calYear, setCalYear] = useState(2026);
  const [calMonth, setCalMonth] = useState(12);
  const [selectedDate, setSelectedDate] = useState<string>("2026-12-11");
  const [listMode, setListMode] = useState<"day" | "all">("day");
  const [statusFilter, setStatusFilter] = useState<"ALL" | "UPCOMING" | "IN_SHOP" | "ABSENT">("ALL");
  const [search, setSearch] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);

  // New Booking Modal state
  const [showNewModal, setShowNewModal] = useState(false);
  const [newServiceId, setNewServiceId] = useState("");
  const [newDateIso, setNewDateIso] = useState("2026-12-11");
  const [newTimeSlot, setNewTimeSlot] = useState("");
  const [availableSlots, setAvailableSlots] = useState<{ time: string; available: boolean }[]>([]);
  const [isLoadingSlots, setIsLoadingSlots] = useState(false);
  const [newClientName, setNewClientName] = useState("");
  const [newClientPhone, setNewClientPhone] = useState("");
  const [newPlate, setNewPlate] = useState("");
  const [newBrandModel, setNewBrandModel] = useState("");
  const [newYear, setNewYear] = useState("");
  const [newNotes, setNewNotes] = useState("");
  const [newInitialStatus, setNewInitialStatus] = useState<"CONFIRMED" | "ARRIVED">("CONFIRMED");
  const [allowOverbook, setAllowOverbook] = useState(false);
  const [isCreating, setIsCreating] = useState(false);
  const [createError, setCreateError] = useState<string | null>(null);
  const [justCreated, setJustCreated] = useState<ReceptionAppointment | null>(null);

  const activeServices = useMemo(
    () => services.filter((s) => s.active !== false),
    [services]
  );

  // Sync to Chile today on mount
  useEffect(() => {
    const t = getTodayChile();
    setTodayIso(t.iso);
    setCalYear(t.year);
    setCalMonth(t.month);
    setSelectedDate(t.iso);
    setNewDateIso(t.iso);
  }, []);

  // Open new booking modal when triggered from mobile bottom bar
  useEffect(() => {
    if (externalOpenCreateSignal > 0) {
      setNewDateIso(selectedDate || todayIso);
      setCreateError(null);
      setJustCreated(null);
      setShowNewModal(true);
    }
  }, [externalOpenCreateSignal, selectedDate, todayIso]);

  // Default service selection
  useEffect(() => {
    if (!newServiceId && activeServices.length > 0) {
      setNewServiceId(activeServices[0].id);
    }
  }, [activeServices, newServiceId]);

  // Load real-time slots when modal opens or service/date changes
  const fetchModalSlots = useCallback(async (dateIso: string, serviceId: string) => {
    if (!dateIso || !serviceId) return;
    const svc = activeServices.find((s) => s.id === serviceId);
    const division = getDivisionGroup(svc?.category || "MECANICA");
    setIsLoadingSlots(true);
    const res = await getDaySlots(dateIso, division);
    setIsLoadingSlots(false);
    const slots = res.slots.length > 0 ? res.slots : getSlotsForDate(dateIso).map((t) => ({ time: t, available: true }));
    setAvailableSlots(slots);
    const firstFree = slots.find((s) => s.available)?.time || slots[0]?.time || "";
    setNewTimeSlot(firstFree);
  }, [activeServices]);

  useEffect(() => {
    if (showNewModal && newDateIso && newServiceId) {
      fetchModalSlots(newDateIso, newServiceId);
    }
  }, [showNewModal, newDateIso, newServiceId, fetchModalSlots]);

  // Group appointments by Chile date ISO
  const appointmentsByDate = useMemo(() => {
    const map = new Map<string, (ReceptionAppointment & { timeStr: string; isoStr: string })[]>();
    for (const app of appointments) {
      const { iso, time } = toChileIsoAndTime(app.date);
      const list = map.get(iso) || [];
      list.push({ ...app, timeStr: time, isoStr: iso });
      map.set(iso, list);
    }
    for (const list of map.values()) {
      list.sort((a, b) => a.timeStr.localeCompare(b.timeStr));
    }
    return map;
  }, [appointments]);

  // Mini-Dashboard metrics (for selected day + 7-day attendance rate)
  const dayDashboard = useMemo(() => {
    const dayList = appointmentsByDate.get(selectedDate) || [];
    const total = dayList.length;
    const upcoming = dayList.filter((a) => a.status === "PENDING" || a.status === "CONFIRMED").length;
    const pendingConfirm = dayList.filter((a) => a.status === "PENDING").length;
    const arrivedOrDone = dayList.filter(
      (a) => a.status === "ARRIVED" || a.status === "COMPLETED"
    ).length;
    const absentOrCancelled = dayList.filter(
      (a) => a.status === "NO_SHOW" || a.status === "CANCELLED"
    ).length;

    // Last 7 days attendance rate (arrived+completed / (arrived+completed+no_show))
    const todayTs = new Date(`${todayIso}T23:59:59`).getTime();
    const weekAgoTs = todayTs - 7 * 86400000;
    let attendedWeek = 0;
    let noShowWeek = 0;
    for (const app of appointments) {
      const ts = new Date(app.date).getTime();
      if (ts >= weekAgoTs && ts <= todayTs) {
        if (app.status === "ARRIVED" || app.status === "COMPLETED") attendedWeek++;
        else if (app.status === "NO_SHOW") noShowWeek++;
      }
    }
    const decided = attendedWeek + noShowWeek;
    const attendancePct = decided > 0 ? Math.round((attendedWeek / decided) * 100) : null;

    return { total, upcoming, pendingConfirm, arrivedOrDone, absentOrCancelled, attendancePct };
  }, [appointmentsByDate, selectedDate, appointments, todayIso]);

  // Calendar grid cells (Monday-first)
  const calendarCells = useMemo(() => {
    const firstDay = new Date(calYear, calMonth - 1, 1);
    const startOffset = (firstDay.getDay() + 6) % 7; // Mon=0 .. Sun=6
    const daysInMonth = new Date(calYear, calMonth, 0).getDate();
    const cells: (string | null)[] = [];
    for (let i = 0; i < startOffset; i++) cells.push(null);
    for (let d = 1; d <= daysInMonth; d++) {
      cells.push(`${calYear}-${String(calMonth).padStart(2, "0")}-${String(d).padStart(2, "0")}`);
    }
    return cells;
  }, [calYear, calMonth]);

  // Filtered list shown BELOW calendar
  const visibleAppointments = useMemo(() => {
    const base =
      listMode === "day"
        ? appointmentsByDate.get(selectedDate) || []
        : [...appointments]
            .map((a) => {
              const { iso, time } = toChileIsoAndTime(a.date);
              return { ...a, timeStr: time, isoStr: iso };
            })
            .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

    const q = search.trim().toLowerCase();
    return base.filter((a) => {
      if (statusFilter === "UPCOMING" && a.status !== "PENDING" && a.status !== "CONFIRMED") return false;
      if (statusFilter === "IN_SHOP" && a.status !== "ARRIVED" && a.status !== "COMPLETED") return false;
      if (statusFilter === "ABSENT" && a.status !== "NO_SHOW" && a.status !== "CANCELLED") return false;
      if (q) {
        const hay = `${a.clientName} ${a.clientPhone} ${a.plateNumber} ${a.brandModel || ""} ${a.bookingCode || ""} ${a.service?.name || ""}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [listMode, appointmentsByDate, selectedDate, appointments, statusFilter, search]);

  const handleQuickStatus = async (id: string, nextStatus: ReceptionStatus) => {
    setBusyId(id);
    try {
      await onStatusChange(id, nextStatus);
    } finally {
      setBusyId(null);
    }
  };

  const handlePrevMonth = () => {
    if (calMonth === 1) {
      setCalYear((y) => y - 1);
      setCalMonth(12);
    } else {
      setCalMonth((m) => m - 1);
    }
  };

  const handleNextMonth = () => {
    if (calMonth === 12) {
      setCalYear((y) => y + 1);
      setCalMonth(1);
    } else {
      setCalMonth((m) => m + 1);
    }
  };

  const handleGoToday = () => {
    const t = getTodayChile();
    setCalYear(t.year);
    setCalMonth(t.month);
    setSelectedDate(t.iso);
    setListMode("day");
  };

  const handleCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreateError(null);
    if (!newServiceId || !newDateIso || !newTimeSlot) {
      setCreateError("Selecciona servicio, fecha y horario.");
      return;
    }
    setIsCreating(true);
    const res = await createReceptionAppointmentAction({
      serviceId: newServiceId,
      dateIso: newDateIso,
      timeSlot: newTimeSlot,
      clientName: newClientName,
      clientPhone: newClientPhone,
      plateNumber: newPlate,
      brandModel: newBrandModel,
      year: newYear,
      notes: newNotes,
      status: newInitialStatus,
      allowOverbook,
    });
    setIsCreating(false);

    if (!res.success || !res.data) {
      setCreateError(res.error || "No se pudo registrar la cita.");
      return;
    }

    setJustCreated(res.data as unknown as ReceptionAppointment);
    setSelectedDate(newDateIso);
    const [y, m] = newDateIso.split("-").map(Number);
    if (y && m) {
      setCalYear(y);
      setCalMonth(m);
    }
    setListMode("day");
    setNewClientName("");
    setNewClientPhone("");
    setNewPlate("");
    setNewBrandModel("");
    setNewYear("");
    setNewNotes("");
    setAllowOverbook(false);
    await onRefresh();
  };

  return (
    <div className="space-y-5">
      {/* ==================== 1. HEADER + PRIMARY CTA ==================== */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-semibold text-[var(--text)] tracking-tight">
            Recepción y Agenda
          </h1>
          <p className="text-xs text-[var(--text-2)] mt-0.5">
            {formatDayHeading(selectedDate, todayIso)}
            {dayDashboard.attendancePct !== null && (
              <span className="ml-2 text-emerald-600 dark:text-emerald-400 font-medium">
                · {dayDashboard.attendancePct}% asistencia (7d)
              </span>
            )}
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setNewDateIso(selectedDate || todayIso);
            setCreateError(null);
            setJustCreated(null);
            setShowNewModal(true);
          }}
          className="inline-flex items-center justify-center gap-2 h-10 px-4 rounded-xl text-xs font-semibold text-white bg-[#009fe3] hover:bg-[#0088c6] shadow-sm shadow-[#009fe3]/25 transition-colors cursor-pointer shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Nueva reserva</span>
        </button>
      </div>

      {/* ==================== 2. MINI-DASHBOARD DIARIO ==================== */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="rounded-2xl bg-[var(--surface)] border border-[var(--line)] p-3.5 sm:p-4">
          <span className="text-[11px] font-medium text-[var(--text-2)]">Citas del día</span>
          <div className="flex items-baseline justify-between mt-1.5">
            <span className="text-2xl font-semibold text-[var(--text)] tabular-nums">
              {dayDashboard.total}
            </span>
            {dayDashboard.pendingConfirm > 0 && (
              <span className="text-[11px] font-medium text-[#009fe3]">
                {dayDashboard.pendingConfirm} por confirmar
              </span>
            )}
          </div>
        </div>

        <div className="rounded-2xl bg-[var(--surface)] border border-[var(--line)] p-3.5 sm:p-4">
          <span className="text-[11px] font-medium text-[var(--text-2)]">Por llegar</span>
          <div className="flex items-baseline justify-between mt-1.5">
            <span className="text-2xl font-semibold text-[#009fe3] tabular-nums">
              {dayDashboard.upcoming}
            </span>
            <span className="text-[11px] text-[var(--text-3)]">en espera</span>
          </div>
        </div>

        <div className="rounded-2xl bg-[var(--surface)] border border-[var(--line)] p-3.5 sm:p-4">
          <span className="text-[11px] font-medium text-[var(--text-2)]">Asistieron / Taller</span>
          <div className="flex items-baseline justify-between mt-1.5">
            <span className="text-2xl font-semibold text-emerald-600 dark:text-emerald-400 tabular-nums">
              {dayDashboard.arrivedOrDone}
            </span>
            <span className="text-[11px] text-emerald-600/80 dark:text-emerald-400/80">ingresados</span>
          </div>
        </div>

        <div className="rounded-2xl bg-[var(--surface)] border border-[var(--line)] p-3.5 sm:p-4">
          <span className="text-[11px] font-medium text-[var(--text-2)]">No vino / Cancel.</span>
          <div className="flex items-baseline justify-between mt-1.5">
            <span className="text-2xl font-semibold text-red-600 dark:text-red-400 tabular-nums">
              {dayDashboard.absentOrCancelled}
            </span>
            <span className="text-[11px] text-[var(--text-3)]">liberados</span>
          </div>
        </div>
      </section>

      {/* ==================== 3. AGENDA / CALENDARIO ARRIBA ==================== */}
      <section className="rounded-2xl bg-[var(--surface)] border border-[var(--line)] p-4 sm:p-5">
        <div className="flex items-center justify-between gap-2 mb-3.5">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handlePrevMonth}
              aria-label="Mes anterior"
              className="w-8 h-8 rounded-lg border border-[var(--line)] hover:border-[var(--line-strong)] flex items-center justify-center text-[var(--text-2)] cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <h2 className="text-sm font-semibold text-[var(--text)] min-w-[136px] text-center">
              {MONTH_NAMES_ES[calMonth - 1]} {calYear}
            </h2>
            <button
              type="button"
              onClick={handleNextMonth}
              aria-label="Mes siguiente"
              className="w-8 h-8 rounded-lg border border-[var(--line)] hover:border-[var(--line-strong)] flex items-center justify-center text-[var(--text-2)] cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          <button
            type="button"
            onClick={handleGoToday}
            className="h-8 px-3 rounded-lg text-xs font-medium text-[#009fe3] bg-[#009fe3]/10 hover:bg-[#009fe3]/18 transition-colors cursor-pointer"
          >
            Hoy
          </button>
        </div>

        {/* Weekday header */}
        <div className="grid grid-cols-7 gap-1 mb-1">
          {WEEKDAYS_SHORT.map((d) => (
            <div
              key={d}
              className="text-center text-[10.5px] font-medium text-[var(--text-3)] py-1"
            >
              {d}
            </div>
          ))}
        </div>

        {/* Days grid */}
        <div className="grid grid-cols-7 gap-1">
          {calendarCells.map((iso, idx) => {
            if (!iso) return <div key={`empty-${idx}`} className="h-11 sm:h-12" />;
            const dayNum = Number(iso.slice(-2));
            const dayApps = appointmentsByDate.get(iso) || [];
            const activeCount = dayApps.filter(
              (a) => a.status !== "CANCELLED" && a.status !== "NO_SHOW"
            ).length;
            const isSelected = listMode === "day" && selectedDate === iso;
            const isToday = iso === todayIso;

            return (
              <button
                key={iso}
                type="button"
                onClick={() => {
                  setSelectedDate(iso);
                  setListMode("day");
                }}
                className={`relative h-11 sm:h-12 rounded-xl flex flex-col items-center justify-center transition-all cursor-pointer ${
                  isSelected
                    ? "bg-[#009fe3] text-white shadow-sm"
                    : isToday
                    ? "bg-[#009fe3]/10 text-[#009fe3] font-semibold border border-[#009fe3]/30"
                    : "hover:bg-[var(--surface-2)] text-[var(--text)]"
                }`}
              >
                <span className="text-xs sm:text-sm font-medium tabular-nums leading-none">
                  {dayNum}
                </span>

                {/* Status dots under day number */}
                {dayApps.length > 0 && (
                  <div className="flex items-center gap-0.5 mt-1">
                    {dayApps.slice(0, 3).map((a) => (
                      <span
                        key={a.id}
                        className={`w-1.5 h-1.5 rounded-full ${
                          isSelected ? "bg-white/90" : STATUS_META[a.status].dot
                        }`}
                      />
                    ))}
                    {activeCount > 3 && (
                      <span
                        className={`text-[9px] font-bold leading-none ml-0.5 ${
                          isSelected ? "text-white" : "text-[var(--text-3)]"
                        }`}
                      >
                        +{activeCount - 3}
                      </span>
                    )}
                  </div>
                )}
              </button>
            );
          })}
        </div>

        {/* Quiet legend */}
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mt-3 pt-3 border-t border-[var(--line)] text-[10.5px] text-[var(--text-3)]">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-[#009fe3]" /> Confirmada / Pend.
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-500" /> Llegó / Lista
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-red-500" /> No asistió
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-slate-400" /> Cancelada
          </span>
        </div>
      </section>

      {/* ==================== 4. LISTA DE RESERVAS POR DÍA ABAJO ==================== */}
      <section className="space-y-3">
        {/* Controls strip */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-2.5">
          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex p-0.5 rounded-lg bg-[var(--surface-2)] border border-[var(--line)]">
              <button
                type="button"
                onClick={() => setListMode("day")}
                className={`px-3 py-1 rounded-md text-xs font-medium transition-colors cursor-pointer ${
                  listMode === "day"
                    ? "bg-[var(--surface)] text-[var(--text)] shadow-2xs"
                    : "text-[var(--text-2)]"
                }`}
              >
                Día ({(appointmentsByDate.get(selectedDate) || []).length})
              </button>
              <button
                type="button"
                onClick={() => setListMode("all")}
                className={`px-3 py-1 rounded-md text-xs font-medium transition-colors cursor-pointer ${
                  listMode === "all"
                    ? "bg-[var(--surface)] text-[var(--text)] shadow-2xs"
                    : "text-[var(--text-2)]"
                }`}
              >
                Todas ({appointments.length})
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-1">
              {(
                [
                  { id: "ALL", label: "Todas" },
                  { id: "UPCOMING", label: "Por llegar" },
                  { id: "IN_SHOP", label: "En taller" },
                  { id: "ABSENT", label: "No vino / Cancel." },
                ] as const
              ).map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setStatusFilter(f.id)}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-medium transition-colors cursor-pointer ${
                    statusFilter === f.id
                      ? "bg-[#2d3139] text-white dark:bg-[#009fe3]"
                      : "text-[var(--text-2)] hover:bg-[var(--surface-2)]"
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>

          <div className="relative w-full md:w-64">
            <Search className="w-3.5 h-3.5 text-[var(--text-3)] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar cliente, patente, código..."
              className="w-full h-9 pl-8 pr-3 rounded-xl bg-[var(--surface)] border border-[var(--line)] text-xs text-[var(--text)] focus:outline-none focus:border-[#009fe3]"
            />
          </div>
        </div>

        {/* Appointment cards list */}
        {visibleAppointments.length === 0 ? (
          <div className="rounded-2xl bg-[var(--surface)] border border-[var(--line)] p-8 text-center space-y-3">
            <CalendarIcon className="w-7 h-7 text-[var(--text-3)] mx-auto" />
            <div className="space-y-1">
              <p className="text-sm font-medium text-[var(--text)]">
                Sin reservas {listMode === "day" ? "para este día" : "con este filtro"}
              </p>
              <p className="text-xs text-[var(--text-2)]">
                Puedes agendar una llamada o cliente presencial con el botón Nueva reserva.
              </p>
            </div>
          </div>
        ) : (
          <div className="space-y-2.5">
            {visibleAppointments.map((app) => {
              const meta = STATUS_META[app.status] || STATUS_META.PENDING;
              const isBusy = busyId === app.id;
              return (
                <motion.article
                  key={app.id}
                  layout
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.2 }}
                  className="rounded-2xl bg-[var(--surface)] border border-[var(--line)] p-4 space-y-3"
                >
                  {/* Row 1: Time + Booking Code + Plate + Status */}
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="inline-flex items-center gap-1 text-sm font-semibold text-[var(--text)] tabular-nums">
                        <Clock className="w-3.5 h-3.5 text-[#009fe3]" />
                        {app.timeStr} hrs
                      </span>
                      {listMode === "all" && (
                        <span className="text-[11px] text-[var(--text-2)] tabular-nums">
                          · {app.isoStr.split("-").reverse().join("-")}
                        </span>
                      )}
                      {app.bookingCode && (
                        <span className="text-[11px] font-mono text-[var(--text-3)]">
                          {app.bookingCode}
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-semibold text-[var(--text)] bg-[var(--surface-2)] border border-[var(--line)] px-2 py-0.5 rounded-md">
                        {app.plateNumber}
                      </span>
                      <span
                        className={`inline-flex items-center gap-1.5 text-[11px] font-medium px-2.5 py-0.5 rounded-full border ${meta.badge}`}
                      >
                        <span className={`w-1.5 h-1.5 rounded-full ${meta.dot}`} />
                        {meta.label}
                      </span>
                    </div>
                  </div>

                  {/* Row 2: Client + Vehicle + Service */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                    <div className="space-y-0.5">
                      <p className="font-semibold text-[var(--text)] text-sm">
                        {app.clientName}
                      </p>
                      <p className="text-[var(--text-2)]">
                        {app.brandModel || "Vehículo por confirmar"}{" "}
                        {app.year ? `(${app.year})` : ""} · {app.clientPhone}
                      </p>
                    </div>
                    <div className="sm:text-right space-y-0.5">
                      <p className="font-medium text-[var(--text)]">
                        {app.service?.name || "Servicio taller"}
                      </p>
                      <p className="text-[11px] text-[var(--text-2)]">
                        {formatCLP(app.estimatedPrice ?? app.service?.priceFrom)} ·{" "}
                        {app.estimatedDuration || app.service?.durationLabel || "60 min"}
                      </p>
                    </div>
                  </div>

                  {app.notes && (
                    <p className="text-[11px] text-[var(--text-2)] bg-[var(--surface-2)] rounded-lg px-3 py-1.5">
                      Nota: {app.notes}
                    </p>
                  )}

                  {/* Row 3: 1-Tap Daily Attendance & Status Controls + Contact */}
                  <div className="pt-2.5 border-t border-[var(--line)] flex flex-col lg:flex-row lg:items-center justify-between gap-2.5">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <button
                        type="button"
                        disabled={isBusy || app.status === "CONFIRMED"}
                        onClick={() => handleQuickStatus(app.id, "CONFIRMED")}
                        className={`inline-flex items-center gap-1 h-8 px-2.5 rounded-lg text-[11px] font-medium border transition-colors cursor-pointer disabled:opacity-45 ${
                          app.status === "CONFIRMED"
                            ? "bg-[#009fe3] text-white border-[#009fe3]"
                            : "bg-[var(--surface-2)] text-[var(--text-2)] border-[var(--line)] hover:border-[#009fe3] hover:text-[#009fe3]"
                        }`}
                      >
                        <Check className="w-3.5 h-3.5" />
                        <span>Confirmar</span>
                      </button>

                      <button
                        type="button"
                        disabled={isBusy || app.status === "ARRIVED"}
                        onClick={() => handleQuickStatus(app.id, "ARRIVED")}
                        className={`inline-flex items-center gap-1 h-8 px-2.5 rounded-lg text-[11px] font-medium border transition-colors cursor-pointer disabled:opacity-45 ${
                          app.status === "ARRIVED"
                            ? "bg-emerald-600 text-white border-emerald-600"
                            : "bg-[var(--surface-2)] text-[var(--text-2)] border-[var(--line)] hover:border-emerald-500 hover:text-emerald-600"
                        }`}
                      >
                        <CarFront className="w-3.5 h-3.5" />
                        <span>Llegó</span>
                      </button>

                      <button
                        type="button"
                        disabled={isBusy || app.status === "COMPLETED"}
                        onClick={() => handleQuickStatus(app.id, "COMPLETED")}
                        className={`inline-flex items-center gap-1 h-8 px-2.5 rounded-lg text-[11px] font-medium border transition-colors cursor-pointer disabled:opacity-45 ${
                          app.status === "COMPLETED"
                            ? "bg-emerald-700 text-white border-emerald-700"
                            : "bg-[var(--surface-2)] text-[var(--text-2)] border-[var(--line)] hover:border-emerald-600 hover:text-emerald-600"
                        }`}
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Listo</span>
                      </button>

                      <button
                        type="button"
                        disabled={isBusy || app.status === "NO_SHOW"}
                        onClick={() => handleQuickStatus(app.id, "NO_SHOW")}
                        className={`inline-flex items-center gap-1 h-8 px-2.5 rounded-lg text-[11px] font-medium border transition-colors cursor-pointer disabled:opacity-45 ${
                          app.status === "NO_SHOW"
                            ? "bg-red-600 text-white border-red-600"
                            : "bg-[var(--surface-2)] text-[var(--text-2)] border-[var(--line)] hover:border-red-500 hover:text-red-600"
                        }`}
                      >
                        <UserX className="w-3.5 h-3.5" />
                        <span>No vino</span>
                      </button>

                      <button
                        type="button"
                        disabled={isBusy || app.status === "CANCELLED"}
                        onClick={() => handleQuickStatus(app.id, "CANCELLED")}
                        className={`inline-flex items-center gap-1 h-8 px-2.5 rounded-lg text-[11px] font-medium border transition-colors cursor-pointer disabled:opacity-45 ${
                          app.status === "CANCELLED"
                            ? "bg-slate-600 text-white border-slate-600"
                            : "bg-[var(--surface-2)] text-[var(--text-2)] border-[var(--line)] hover:border-slate-400"
                        }`}
                      >
                        <XCircle className="w-3.5 h-3.5" />
                        <span>Cancelar</span>
                      </button>
                    </div>

                    <div className="flex items-center justify-between lg:justify-end gap-1.5">
                      <span
                        title="Próxima fase: registro fotográfico obligatorio al ingreso"
                        className="inline-flex items-center gap-1 text-[10.5px] text-[var(--text-3)] px-2 py-1 rounded-lg bg-[var(--surface-2)] border border-dashed border-[var(--line)]"
                      >
                        <Camera className="w-3 h-3" />
                        <span>Ingreso fotos (pronto)</span>
                      </span>

                      <div className="flex items-center gap-1.5">
                        <a
                          href={`tel:${app.clientPhone.replace(/\s+/g, "")}`}
                          className="inline-flex items-center justify-center w-8 h-8 rounded-lg border border-[var(--line)] text-[var(--text-2)] hover:text-[#009fe3] hover:border-[#009fe3] transition-colors"
                          title="Llamar al cliente"
                        >
                          <Phone className="w-3.5 h-3.5" />
                        </a>
                        <a
                          href={buildWhatsAppLink(app)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 h-8 px-2.5 rounded-lg text-[11px] font-medium text-white bg-emerald-600 hover:bg-emerald-700 transition-colors"
                        >
                          <MessageCircle className="w-3.5 h-3.5" />
                          <span>WhatsApp</span>
                        </a>
                        <button
                          type="button"
                          onClick={() => onDelete(app.id)}
                          className="inline-flex items-center justify-center w-8 h-8 rounded-lg text-[var(--text-3)] hover:text-red-500 hover:bg-red-500/10 transition-colors cursor-pointer"
                          title="Eliminar reserva"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                </motion.article>
              );
            })}
          </div>
        )}
      </section>

      {/* ==================== 5. FAST PHONE / WALK-IN BOOKING MODAL ==================== */}
      <AnimatePresence>
        {showNewModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setShowNewModal(false)}
            className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-end sm:items-center justify-center sm:p-4"
          >
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 16 }}
              transition={{ duration: 0.2 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full sm:max-w-lg max-h-[90vh] overflow-y-auto rounded-t-3xl sm:rounded-2xl bg-[var(--surface)] border border-[var(--line)] p-5 sm:p-6 shadow-2xl space-y-4"
            >
              <div className="flex items-center justify-between border-b border-[var(--line)] pb-3">
                <div>
                  <h3 className="text-base font-semibold text-[var(--text)]">
                    Agendar reserva en recepción
                  </h3>
                  <p className="text-[11px] text-[var(--text-2)]">
                    Para clientes por teléfono o ingreso presencial
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowNewModal(false)}
                  className="p-1.5 rounded-lg text-[var(--text-3)] hover:text-[var(--text)] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {justCreated ? (
                <div className="py-4 text-center space-y-4">
                  <div className="w-12 h-12 rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mx-auto">
                    <CheckCircle2 className="w-6 h-6" />
                  </div>
                  <div className="space-y-1">
                    <p className="text-base font-semibold text-[var(--text)]">
                      Reserva {justCreated.bookingCode} agendada
                    </p>
                    <p className="text-xs text-[var(--text-2)]">
                      {justCreated.clientName} · {justCreated.plateNumber} ·{" "}
                      {justCreated.service?.name}
                    </p>
                  </div>
                  <div className="flex flex-col sm:flex-row gap-2 pt-2">
                    <a
                      href={buildWhatsAppLink(justCreated)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex-1 inline-flex items-center justify-center gap-1.5 h-10 rounded-xl text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 transition-colors"
                    >
                      <MessageCircle className="w-4 h-4" />
                      <span>Enviar confirmación WhatsApp</span>
                    </a>
                    <button
                      type="button"
                      onClick={() => {
                        setJustCreated(null);
                        setShowNewModal(false);
                      }}
                      className="h-10 px-4 rounded-xl text-xs font-medium border border-[var(--line)] text-[var(--text)] hover:bg-[var(--surface-2)] cursor-pointer"
                    >
                      Cerrar
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleCreateSubmit} className="space-y-3.5 text-xs">
                  {/* Service */}
                  <div>
                    <label className="block text-[11px] font-medium text-[var(--text-2)] mb-1">
                      Servicio *
                    </label>
                    <select
                      required
                      value={newServiceId}
                      onChange={(e) => setNewServiceId(e.target.value)}
                      className="w-full h-10 px-3 rounded-xl bg-[var(--surface-2)] border border-[var(--line)] text-xs text-[var(--text)] focus:outline-none focus:border-[#009fe3]"
                    >
                      {BOOKING_CATEGORIES.map((cat) => {
                        const catSvcs = activeServices.filter((s) => s.category === cat.key);
                        if (catSvcs.length === 0) return null;
                        return (
                          <optgroup key={cat.key} label={cat.label}>
                            {catSvcs.map((s) => (
                              <option key={s.id} value={s.id}>
                                {s.name} ({formatCLP(s.priceFrom)})
                              </option>
                            ))}
                          </optgroup>
                        );
                      })}
                    </select>
                  </div>

                  {/* Date & Initial Status */}
                  <div className="grid grid-cols-2 gap-2.5">
                    <div>
                      <label className="block text-[11px] font-medium text-[var(--text-2)] mb-1">
                        Fecha *
                      </label>
                      <input
                        type="date"
                        required
                        value={newDateIso}
                        onChange={(e) => setNewDateIso(e.target.value)}
                        className="w-full h-10 px-3 rounded-xl bg-[var(--surface-2)] border border-[var(--line)] text-xs text-[var(--text)] focus:outline-none focus:border-[#009fe3]"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-medium text-[var(--text-2)] mb-1">
                        Estado inicial
                      </label>
                      <select
                        value={newInitialStatus}
                        onChange={(e) =>
                          setNewInitialStatus(e.target.value as "CONFIRMED" | "ARRIVED")
                        }
                        className="w-full h-10 px-3 rounded-xl bg-[var(--surface-2)] border border-[var(--line)] text-xs text-[var(--text)] focus:outline-none focus:border-[#009fe3]"
                      >
                        <option value="CONFIRMED">Confirmada (llamada)</option>
                        <option value="ARRIVED">Llegó ahora (presencial)</option>
                      </select>
                    </div>
                  </div>

                  {/* Live time slots */}
                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label className="text-[11px] font-medium text-[var(--text-2)]">
                        Horario disponible *
                      </label>
                      <label className="inline-flex items-center gap-1.5 text-[11px] text-[var(--text-3)] cursor-pointer">
                        <input
                          type="checkbox"
                          checked={allowOverbook}
                          onChange={(e) => setAllowOverbook(e.target.checked)}
                          className="accent-[#009fe3]"
                        />
                        <span>Permitir sobrecupo</span>
                      </label>
                    </div>

                    {isLoadingSlots ? (
                      <div className="h-10 flex items-center gap-2 text-[var(--text-3)]">
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        <span>Consultando disponibilidad...</span>
                      </div>
                    ) : availableSlots.length === 0 ? (
                      <p className="text-[11px] text-red-600 dark:text-red-400">
                        Domingo cerrado (elige otro día).
                      </p>
                    ) : (
                      <div className="grid grid-cols-4 sm:grid-cols-5 gap-1.5">
                        {availableSlots.map((slot) => {
                          const disabled = !slot.available && !allowOverbook;
                          const selected = newTimeSlot === slot.time;
                          return (
                            <button
                              key={slot.time}
                              type="button"
                              disabled={disabled}
                              onClick={() => setNewTimeSlot(slot.time)}
                              className={`h-8 rounded-lg text-xs font-medium tabular-nums border transition-colors cursor-pointer disabled:opacity-35 disabled:cursor-not-allowed ${
                                selected
                                  ? "bg-[#009fe3] text-white border-[#009fe3]"
                                  : slot.available
                                  ? "bg-[var(--surface-2)] text-[var(--text)] border-[var(--line)] hover:border-[#009fe3]"
                                  : "bg-red-500/8 text-red-600 border-red-500/20"
                              }`}
                            >
                              {slot.time}
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>

                  {/* Client & Vehicle fields */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <div>
                      <label className="block text-[11px] font-medium text-[var(--text-2)] mb-1">
                        Nombre cliente *
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="Ej: Juan Pérez"
                        value={newClientName}
                        onChange={(e) => setNewClientName(e.target.value)}
                        className="w-full h-10 px-3 rounded-xl bg-[var(--surface-2)] border border-[var(--line)] text-xs text-[var(--text)] focus:outline-none focus:border-[#009fe3]"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-medium text-[var(--text-2)] mb-1">
                        Teléfono / WhatsApp *
                      </label>
                      <input
                        type="tel"
                        required
                        placeholder="+56 9 1234 5678"
                        value={newClientPhone}
                        onChange={(e) => setNewClientPhone(e.target.value)}
                        className="w-full h-10 px-3 rounded-xl bg-[var(--surface-2)] border border-[var(--line)] text-xs text-[var(--text)] focus:outline-none focus:border-[#009fe3]"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-2.5">
                    <div>
                      <label className="block text-[11px] font-medium text-[var(--text-2)] mb-1">
                        Patente *
                      </label>
                      <input
                        type="text"
                        required
                        maxLength={10}
                        placeholder="ABCD12"
                        value={newPlate}
                        onChange={(e) => setNewPlate(e.target.value.toUpperCase())}
                        className="w-full h-10 px-3 rounded-xl bg-[var(--surface-2)] border border-[var(--line)] text-xs font-mono uppercase text-[var(--text)] focus:outline-none focus:border-[#009fe3]"
                      />
                    </div>
                    <div className="col-span-2">
                      <label className="block text-[11px] font-medium text-[var(--text-2)] mb-1">
                        Marca y modelo
                      </label>
                      <input
                        type="text"
                        placeholder="Ej: Toyota Hilux"
                        value={newBrandModel}
                        onChange={(e) => setNewBrandModel(e.target.value)}
                        className="w-full h-10 px-3 rounded-xl bg-[var(--surface-2)] border border-[var(--line)] text-xs text-[var(--text)] focus:outline-none focus:border-[#009fe3]"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-medium text-[var(--text-2)] mb-1">
                      Observaciones (opcional)
                    </label>
                    <input
                      type="text"
                      placeholder="Ej: Cliente pide revisión frenos traseros"
                      value={newNotes}
                      onChange={(e) => setNewNotes(e.target.value)}
                      className="w-full h-10 px-3 rounded-xl bg-[var(--surface-2)] border border-[var(--line)] text-xs text-[var(--text)] focus:outline-none focus:border-[#009fe3]"
                    />
                  </div>

                  {createError && (
                    <p className="text-xs text-red-600 dark:text-red-400 font-medium">
                      {createError}
                    </p>
                  )}

                  <div className="flex items-center justify-end gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() => setShowNewModal(false)}
                      className="h-10 px-4 rounded-xl text-xs font-medium text-[var(--text-2)] hover:text-[var(--text)] cursor-pointer"
                    >
                      Cancelar
                    </button>
                    <button
                      type="submit"
                      disabled={isCreating || availableSlots.length === 0}
                      className="inline-flex items-center gap-1.5 h-10 px-5 rounded-xl text-xs font-semibold text-white bg-[#009fe3] hover:bg-[#0088c6] disabled:opacity-50 transition-colors cursor-pointer"
                    >
                      {isCreating && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                      <span>Guardar reserva</span>
                    </button>
                  </div>
                </form>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
