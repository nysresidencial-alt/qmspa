"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  Car,
  Calendar,
  Image as ImageIcon,
  Plus,
  Trash2,
  CheckCircle,
  Clock,
  Phone,
  ArrowLeft,
  SlidersHorizontal,
  ExternalLink,
  ShieldAlert,
} from "lucide-react";
import {
  getShowcaseWorks,
  createShowcaseWork,
  deleteShowcaseWork,
  getAppointments,
  updateAppointmentStatus,
} from "@/app/actions/admin";
import { ThemeToggle } from "@/components/ThemeToggle";
import { AdminWorksSkeleton, AdminAppointmentsSkeleton } from "@/components/Skeletons";

export default function AdminPage() {
  const [activeTab, setActiveTab] = useState<"showcase" | "appointments">("showcase");

  // Showcase state
  const [works, setWorks] = useState<any[]>([]);
  const [isLoadingWorks, setIsLoadingWorks] = useState(true);

  // New Case Form
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("bodywork");
  const [vehicle, setVehicle] = useState("");
  const [repairTime, setRepairTime] = useState("3 días hábiles");
  const [beforeImage, setBeforeImage] = useState("");
  const [afterImage, setAfterImage] = useState("");
  const [description, setDescription] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  // Appointments state
  const [appointments, setAppointments] = useState<any[]>([]);
  const [isLoadingApps, setIsLoadingApps] = useState(true);

  // Preview slider position & auto-preview
  const [previewSlider, setPreviewSlider] = useState(50);
  const [autoPreview, setAutoPreview] = useState(true);

  useEffect(() => {
    if (!autoPreview || (!beforeImage && !afterImage)) return;
    let rafId = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const cycle = 5600;
      const p = ((now - start) % cycle) / cycle;
      const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
      let pos = 86;
      if (p < 0.18) pos = 86;
      else if (p < 0.5) pos = 86 - ease((p - 0.18) / 0.32) * 72;
      else if (p < 0.72) pos = 14;
      else pos = 14 + ease((p - 0.72) / 0.28) * 72;
      setPreviewSlider(pos);
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [autoPreview, beforeImage, afterImage]);

  const loadData = async () => {
    setIsLoadingWorks(true);
    const resWorks = await getShowcaseWorks();
    if (resWorks.success) setWorks(resWorks.data || []);
    setIsLoadingWorks(false);

    setIsLoadingApps(true);
    const resApps = await getAppointments();
    if (resApps.success) setAppointments(resApps.data || []);
    setIsLoadingApps(false);
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleCreateWork = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!beforeImage || !afterImage || !title || !vehicle) {
      alert("Por favor completa los campos obligatorios y añade las imágenes de antes y después.");
      return;
    }

    setIsSaving(true);
    const res = await createShowcaseWork({
      title,
      category,
      vehicle,
      repairTime,
      beforeImage,
      afterImage,
      description,
    });

    setIsSaving(false);
    if (res.success) {
      setTitle("");
      setVehicle("");
      setBeforeImage("");
      setAfterImage("");
      setDescription("");
      loadData();
    } else {
      alert("Error al guardar: " + res.error);
    }
  };

  const handleDeleteWork = async (id: string) => {
    if (confirm("¿Seguro que deseas eliminar este caso de Antes / Después?")) {
      await deleteShowcaseWork(id);
      loadData();
    }
  };

  const handleStatusChange = async (id: string, newStatus: any) => {
    await updateAppointmentStatus(id, newStatus);
    loadData();
  };

  return (
    <div className="min-h-screen bg-white dark:bg-[#090d12] text-[#0f172a] dark:text-[#f8fafc] transition-colors">
      {/* Admin Top Header */}
      <header className="border-b border-[#e2e8f0] dark:border-[#1e293b] bg-[#f8fafc] dark:bg-[#101620] sticky top-0 z-30 px-6 py-4">
        <div className="max-w-[1320px] mx-auto flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-[#475569] dark:text-[#94a3b8] hover:text-[#009fe3] px-3.5 py-1.5 rounded-full bg-white dark:bg-[#161e2c] border border-[#e2e8f0] dark:border-[#1e293b] transition-colors shadow-sm"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Volver a la web</span>
            </Link>

            <div className="flex items-center gap-2">
              <div className="relative h-8 w-24">
                <Image
                  src="/logo-qm.png"
                  alt="QM Logo"
                  fill
                  className="object-contain object-left"
                />
              </div>
              <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-[#e0f2fe] text-[#009fe3] border border-[#009fe3]/30">
                Panel Taller
              </span>
            </div>
          </div>

          {/* Tab Selector & Theme Toggle */}
          <div className="flex items-center gap-3">
            <ThemeToggle />

            <div className="flex items-center gap-1 p-1 rounded-full bg-white dark:bg-[#161e2c] border border-[#e2e8f0] dark:border-[#1e293b] shadow-sm">
              <button
                onClick={() => setActiveTab("showcase")}
                className={`px-4 py-1.5 rounded-full text-xs font-bold transition-all ${
                  activeTab === "showcase"
                    ? "bg-[#009fe3] text-white shadow-sm"
                    : "text-[#475569] dark:text-[#94a3b8] hover:text-[#009fe3]"
                }`}
              >
                Reparaciones Antes/Después
              </button>
              <button
                onClick={() => setActiveTab("appointments")}
                className={`px-4 py-1.5 rounded-full text-xs font-bold transition-all ${
                  activeTab === "appointments"
                    ? "bg-[#009fe3] text-white shadow-sm"
                    : "text-[#475569] dark:text-[#94a3b8] hover:text-[#009fe3]"
                }`}
              >
                Citas & Agenda ({appointments.length})
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-[1320px] mx-auto px-4 sm:px-8 py-10">
        {/* TAB 1: SHOWCASE BEFORE & AFTER MANAGER */}
        {activeTab === "showcase" && (
          <div className="space-y-12">
            <div>
              <h1 className="text-3xl font-extrabold text-[#0f172a] dark:text-white tracking-tight">
                Gestor de Reparaciones "Antes y Después"
              </h1>
              <p className="text-sm text-[#475569] dark:text-[#94a3b8] mt-1">
                Sube fotos del daño inicial y el resultado entregado por Quality Maule. Se
                mostrarán automáticamente con el slider interactivo en la sección de Trabajos.
              </p>
            </div>

            {/* Form + Live Preview Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              {/* Form (7 cols) */}
              <form
                onSubmit={handleCreateWork}
                className="lg:col-span-7 rounded-[22px] bg-[#f8fafc] dark:bg-[#101620] border border-[#e2e8f0] dark:border-[#1e293b] p-6 sm:p-8 space-y-5 shadow-sm"
              >
                <div className="flex items-center justify-between border-b border-[#e2e8f0] dark:border-[#1e293b] pb-3">
                  <h3 className="text-base font-bold text-[#0f172a] dark:text-white flex items-center gap-2">
                    <Plus className="w-4 h-4 text-[#009fe3]" />
                    <span>Añadir Nueva Reparación</span>
                  </h3>
                  <span className="text-[11px] text-[#64748b]">Guarda en Supabase PostgreSQL</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-[#475569] dark:text-[#94a3b8] mb-1.5">
                      Título del trabajo *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="Ej: Desabolladura de costado y pintura en horno"
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      className="w-full h-10 px-3.5 rounded-[12px] bg-white dark:bg-[#161e2c] border border-[#e2e8f0] dark:border-[#1e293b] text-sm text-[#0f172a] dark:text-[#f8fafc] focus:outline-none focus:border-[#009fe3]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-[#475569] dark:text-[#94a3b8] mb-1.5">
                      Vehículo *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="Ej: Toyota Hilux 2023"
                      value={vehicle}
                      onChange={(e) => setVehicle(e.target.value)}
                      className="w-full h-10 px-3.5 rounded-[12px] bg-white dark:bg-[#161e2c] border border-[#e2e8f0] dark:border-[#1e293b] text-sm text-[#0f172a] dark:text-[#f8fafc] focus:outline-none focus:border-[#009fe3]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-[#475569] dark:text-[#94a3b8] mb-1.5">
                      Categoría
                    </label>
                    <select
                      value={category}
                      onChange={(e) => setCategory(e.target.value)}
                      className="w-full h-10 px-3.5 rounded-[12px] bg-white dark:bg-[#161e2c] border border-[#e2e8f0] dark:border-[#1e293b] text-sm text-[#0f172a] dark:text-[#f8fafc] focus:outline-none focus:border-[#009fe3]"
                    >
                      <option value="mechanics">🔧 Mecánica & Scanner</option>
                      <option value="bodywork">Chapa & Estructura</option>
                      <option value="paint">Pintura al Horno</option>
                      <option value="polishing">Pulido y Detailing</option>
                      <option value="wheels">Restauración de Llantas</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-[#475569] dark:text-[#94a3b8] mb-1.5">
                      Tiempo de entrega
                    </label>
                    <input
                      type="text"
                      placeholder="Ej: 3 días hábiles"
                      value={repairTime}
                      onChange={(e) => setRepairTime(e.target.value)}
                      className="w-full h-10 px-3.5 rounded-[12px] bg-white dark:bg-[#161e2c] border border-[#e2e8f0] dark:border-[#1e293b] text-sm text-[#0f172a] dark:text-[#f8fafc] focus:outline-none focus:border-[#009fe3]"
                    />
                  </div>
                </div>

                {/* Photo URLs */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-[#475569] dark:text-[#94a3b8] mb-1.5">
                      Foto "Antes" (URL) *
                    </label>
                    <input
                      type="url"
                      required
                      placeholder="https://... o enlace a foto de daño"
                      value={beforeImage}
                      onChange={(e) => setBeforeImage(e.target.value)}
                      className="w-full h-10 px-3.5 rounded-[12px] bg-white dark:bg-[#161e2c] border border-[#e2e8f0] dark:border-[#1e293b] text-sm text-[#0f172a] dark:text-[#f8fafc] focus:outline-none focus:border-[#009fe3]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-[#475569] dark:text-[#94a3b8] mb-1.5">
                      Foto "Después" (URL) *
                    </label>
                    <input
                      type="url"
                      required
                      placeholder="https://... o enlace a foto restaurada"
                      value={afterImage}
                      onChange={(e) => setAfterImage(e.target.value)}
                      className="w-full h-10 px-3.5 rounded-[12px] bg-white dark:bg-[#161e2c] border border-[#e2e8f0] dark:border-[#1e293b] text-sm text-[#0f172a] dark:text-[#f8fafc] focus:outline-none focus:border-[#009fe3]"
                    />
                  </div>
                </div>

                {/* Description */}
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#475569] dark:text-[#94a3b8] mb-1.5">
                    Detalle del procedimiento aplicado (Opcional)
                  </label>
                  <textarea
                    rows={2}
                    placeholder="Ej: Tracción en cancha de estiraje, aplicación de fondo epóxico y 2 capas de barniz secado en cabina a 60°C..."
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-[12px] bg-white dark:bg-[#161e2c] border border-[#e2e8f0] dark:border-[#1e293b] text-sm text-[#0f172a] dark:text-[#f8fafc] focus:outline-none focus:border-[#009fe3]"
                  />
                </div>

                <button
                  type="submit"
                  disabled={isSaving}
                  className="w-full h-11 rounded-full font-bold text-xs uppercase tracking-wider text-white bg-[#009fe3] hover:bg-[#0088c6] shadow-md shadow-[#009fe3]/25 transition-all disabled:opacity-50"
                >
                  {isSaving ? "Guardando en Supabase..." : "Publicar caso en la web"}
                </button>
              </form>

              {/* Live Preview (5 cols) */}
              <div className="lg:col-span-5 rounded-[22px] bg-[#f8fafc] dark:bg-[#101620] border border-[#e2e8f0] dark:border-[#1e293b] p-6 space-y-4 shadow-sm">
                <div className="flex items-center justify-between border-b border-[#e2e8f0] dark:border-[#1e293b] pb-3">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-[#475569] dark:text-[#94a3b8]">
                    Vista Previa del Slider
                  </h3>
                  <button
                    type="button"
                    onClick={() => setAutoPreview((prev) => !prev)}
                    className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full border transition-colors ${
                      autoPreview
                        ? "bg-[#009fe3]/10 text-[#009fe3] border-[#009fe3]/30"
                        : "bg-white dark:bg-[#161e2c] text-[#64748b] border-slate-200 dark:border-slate-700"
                    }`}
                  >
                    {autoPreview ? "Auto-animación ON" : "Control manual"}
                  </button>
                </div>

                {/* Simulated Before/After Slider (ANTES left, DESPUÉS right) */}
                <div className="relative w-full aspect-[4/3] rounded-[18px] overflow-hidden bg-slate-200 dark:bg-[#101012] border border-[#e2e8f0] dark:border-[#2a2a2e] select-none">
                  {beforeImage ? (
                    <img
                      src={beforeImage}
                      alt="Antes"
                      className="absolute inset-0 w-full h-full object-cover"
                    />
                  ) : (
                    <div className="absolute inset-0 flex flex-col items-center justify-center text-[#94a3b8] text-xs">
                      <ImageIcon className="w-8 h-8 mb-2" />
                      <span>Ingresa la URL de la foto Antes</span>
                    </div>
                  )}

                  {afterImage && (
                    <div
                      className="absolute inset-0 w-full h-full overflow-hidden"
                      style={{ clipPath: `inset(0 0 0 ${previewSlider}%)` }}
                    >
                      <img
                        src={afterImage}
                        alt="Después"
                        className="absolute inset-0 w-full h-full object-cover"
                      />
                    </div>
                  )}

                  {/* Badges */}
                  <span className="absolute top-3 left-3 text-[10px] font-bold px-2 py-0.5 rounded bg-[#2d3139] text-white">
                    ANTES
                  </span>
                  <span className="absolute top-3 right-3 text-[10px] font-bold px-2 py-0.5 rounded bg-[#009fe3] text-white">
                    DESPUÉS
                  </span>

                  {/* Slider Control Line */}
                  <div
                    className="absolute inset-y-0 w-0.5 bg-white flex items-center justify-center"
                    style={{ left: `${previewSlider}%` }}
                  >
                    <div className="w-6 h-6 -ml-3 rounded-full bg-white text-black flex items-center justify-center shadow-lg">
                      <SlidersHorizontal className="w-3 h-3 text-[#009fe3]" />
                    </div>
                  </div>
                </div>

                {/* Range bar to test slider */}
                <div>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={Math.round(previewSlider)}
                    onChange={(e) => {
                      setAutoPreview(false);
                      setPreviewSlider(Number(e.target.value));
                    }}
                    className="w-full accent-[#009fe3]"
                  />
                  <div className="flex justify-between text-[10px] text-[#64748b] dark:text-[#94a3b8] mt-1">
                    <span>100% Después</span>
                    <span>50% Split</span>
                    <span>100% Antes</span>
                  </div>
                </div>

                <div className="pt-2">
                  <h4 className="text-sm font-bold text-[#0f172a] dark:text-white">
                    {title || "Título de ejemplo"}
                  </h4>
                  <p className="text-xs text-[#64748b] dark:text-[#94a3b8]">
                    {vehicle || "Vehículo ejemplo"}
                  </p>
                </div>
              </div>
            </div>

            {/* List of Published Works in Supabase */}
            <div className="space-y-4 pt-6 border-t border-[#e2e8f0] dark:border-[#1e293b]">
              <h3 className="text-xl font-bold text-[#0f172a] dark:text-white">
                Casos publicados en base de datos ({works.length})
              </h3>

              {isLoadingWorks ? (
                <AdminWorksSkeleton />
              ) : works.length === 0 ? (
                <div className="p-8 rounded-[18px] bg-[#f8fafc] dark:bg-[#101620] border border-[#e2e8f0] dark:border-[#1e293b] text-center text-xs text-[#64748b] dark:text-[#94a3b8]">
                  Aún no has añadido reparaciones a la base de datos de Supabase. Añade la primera arriba para que se refleje de inmediato en la web.
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                  {works.map((item) => (
                    <div
                      key={item.id}
                      className="rounded-[18px] bg-[#f8fafc] dark:bg-[#101620] border border-[#e2e8f0] dark:border-[#1e293b] p-3.5 flex flex-col justify-between shadow-sm"
                    >
                      <div className="aspect-[4/3] rounded-[12px] overflow-hidden relative mb-2.5">
                        <img
                          src={item.afterImage}
                          alt={item.title}
                          className="w-full h-full object-cover"
                        />
                        <span className="absolute top-2 right-2 text-[9px] font-bold px-1.5 py-0.5 rounded bg-[#009fe3] text-white">
                          DESPUÉS
                        </span>
                      </div>
                      <div>
                        <h5 className="text-xs font-bold text-[#0f172a] dark:text-white line-clamp-1">
                          {item.title}
                        </h5>
                        <p className="text-[11px] text-[#64748b] dark:text-[#94a3b8]">
                          {item.vehicle}
                        </p>
                      </div>
                      <div className="pt-3 flex items-center justify-between border-t border-[#e2e8f0] dark:border-[#1e293b] mt-3">
                        <span className="text-[10px] text-[#94a3b8]">{item.repairTime}</span>
                        <button
                          onClick={() => handleDeleteWork(item.id)}
                          className="text-[#94a3b8] hover:text-red-500 p-1 rounded"
                          title="Eliminar"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 2: APPOINTMENTS & AGENDA MANAGER */}
        {activeTab === "appointments" && (
          <div className="space-y-8">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div>
                <h1 className="text-3xl font-extrabold text-[#0f172a] dark:text-white tracking-tight">
                  Gestión de Citas y Recepciones
                </h1>
                <p className="text-sm text-[#64748b] dark:text-[#94a3b8] mt-1">
                  Revisa las valoraciones y reservas generadas por los clientes a través del sitio web.
                </p>
              </div>

              <button
                onClick={loadData}
                className="h-9 px-4 rounded-full text-xs font-bold bg-[#f1f5f9] dark:bg-[#161e2c] border border-[#e2e8f0] dark:border-[#1e293b] text-[#2d3139] dark:text-[#f8fafc] hover:border-[#009fe3] transition-colors self-start sm:self-auto shadow-sm"
              >
                Actualizar lista
              </button>
            </div>

            {isLoadingApps ? (
              <AdminAppointmentsSkeleton />
            ) : appointments.length === 0 ? (
              <div className="p-12 rounded-[22px] bg-[#f8fafc] dark:bg-[#101620] border border-[#e2e8f0] dark:border-[#1e293b] text-center space-y-3">
                <Calendar className="w-10 h-10 text-[#94a3b8] mx-auto" />
                <h3 className="text-base font-bold text-[#0f172a] dark:text-white">
                  No hay citas registradas todavía
                </h3>
                <p className="text-xs text-[#64748b] dark:text-[#94a3b8] max-w-sm mx-auto">
                  Las reservas realizadas por los usuarios en el paso 3 de la web aparecerán aquí en tiempo real.
                </p>
              </div>
            ) : (
              <div className="rounded-[22px] bg-white dark:bg-[#101620] border border-[#e2e8f0] dark:border-[#1e293b] overflow-hidden shadow-sm">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-[#f8fafc] dark:bg-[#161e2c] text-[#475569] dark:text-[#94a3b8] uppercase font-bold tracking-wider border-b border-[#e2e8f0] dark:border-[#1e293b]">
                      <tr>
                        <th className="py-3 px-4">Fecha & Hora</th>
                        <th className="py-3 px-4">Cliente</th>
                        <th className="py-3 px-4">Vehículo & Patente</th>
                        <th className="py-3 px-4">Servicio / Detalle</th>
                        <th className="py-3 px-4">Estado</th>
                        <th className="py-3 px-4 text-right">Acciones</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#e2e8f0] dark:divide-[#1e293b]">
                      {appointments.map((app) => (
                        <tr key={app.id} className="hover:bg-slate-50 dark:hover:bg-white/[0.02] transition-colors">
                          <td className="py-3.5 px-4 font-bold text-[#0f172a] dark:text-white whitespace-nowrap">
                            {new Date(app.date).toLocaleDateString("es-CL")} ·{" "}
                            {new Date(app.date).toLocaleTimeString("es-CL", {
                              hour: "2-digit",
                              minute: "2-digit",
                            })}
                          </td>
                          <td className="py-3.5 px-4">
                            <p className="font-semibold text-[#0f172a] dark:text-white">{app.clientName}</p>
                            <p className="text-[#64748b] dark:text-[#94a3b8]">{app.clientPhone}</p>
                          </td>
                          <td className="py-3.5 px-4">
                            <span className="font-mono font-bold text-[#009fe3] bg-[#e0f2fe] dark:bg-[#009fe3]/15 px-1.5 py-0.5 rounded border border-[#009fe3]/30">
                              {app.plateNumber}
                            </span>
                            <span className="ml-2 font-medium text-[#0f172a] dark:text-white">
                              {app.brandModel || "-"}
                            </span>
                          </td>
                          <td className="py-3.5 px-4 text-[#475569] dark:text-[#94a3b8] max-w-xs truncate">
                            {app.service?.name || app.notes || "Inspección general"}
                          </td>
                          <td className="py-3.5 px-4">
                            <select
                              value={app.status}
                              onChange={(e) => handleStatusChange(app.id, e.target.value)}
                              className="bg-white dark:bg-[#161e2c] border border-[#e2e8f0] dark:border-[#1e293b] text-xs font-semibold rounded-lg px-2.5 py-1 text-[#0f172a] dark:text-white focus:outline-none focus:border-[#009fe3]"
                            >
                              <option value="PENDING">Pendiente</option>
                              <option value="CONFIRMED">Confirmada</option>
                              <option value="COMPLETED">Completada</option>
                              <option value="CANCELLED">Cancelada</option>
                            </select>
                          </td>
                          <td className="py-3.5 px-4 text-right whitespace-nowrap">
                            <a
                              href={`https://wa.me/${app.clientPhone.replace(/\D/g, "")}?text=Hola%20${encodeURIComponent(
                                app.clientName
                              )},%20te%20escribimos%20de%20Quality%20Maule%20SpA%20respecto%20a%20tu%20cita.`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold text-white bg-[#009fe3] hover:bg-[#0088c6] transition-colors"
                            >
                              <Phone className="w-3 h-3" />
                              <span>WhatsApp</span>
                            </a>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
