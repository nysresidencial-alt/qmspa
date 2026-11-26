"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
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

  // Preview slider position
  const [previewSlider, setPreviewSlider] = useState(50);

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
    <div className="min-h-screen bg-[#0b0b0c] text-[#f4f4f5]">
      {/* Admin Top Header */}
      <header className="border-b border-[#2a2a2e] bg-[#151517] sticky top-0 z-30 px-6 py-4">
        <div className="max-w-[1320px] mx-auto flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#8c8c93] hover:text-white px-3 py-1.5 rounded-full bg-[#1c1c1f] border border-[#2a2a2e] transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Volver a la web</span>
            </Link>

            <div className="flex items-center gap-2">
              <span className="text-lg font-black tracking-tight text-white">
                QUALITY<span className="text-[#e31b23] ml-0.5">MAULE</span>
              </span>
              <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-[#e31b23]/20 text-[#ff4d53] border border-[#e31b23]/30">
                Panel Taller
              </span>
            </div>
          </div>

          {/* Tab Selector */}
          <div className="flex items-center gap-1 p-1 rounded-full bg-[#1c1c1f] border border-[#2a2a2e]">
            <button
              onClick={() => setActiveTab("showcase")}
              className={`px-4 py-1.5 rounded-full text-xs font-bold transition-all ${
                activeTab === "showcase"
                  ? "bg-[#e31b23] text-white shadow-sm"
                  : "text-[#8c8c93] hover:text-white"
              }`}
            >
              Reparaciones Antes/Después
            </button>
            <button
              onClick={() => setActiveTab("appointments")}
              className={`px-4 py-1.5 rounded-full text-xs font-bold transition-all ${
                activeTab === "appointments"
                  ? "bg-[#e31b23] text-white shadow-sm"
                  : "text-[#8c8c93] hover:text-white"
              }`}
            >
              Citas & Agenda ({appointments.length})
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-[1320px] mx-auto px-4 sm:px-8 py-10">
        {/* TAB 1: SHOWCASE BEFORE & AFTER MANAGER */}
        {activeTab === "showcase" && (
          <div className="space-y-12">
            <div>
              <h1 className="text-3xl font-extrabold text-white tracking-tight">
                Gestor de Reparaciones "Antes y Después"
              </h1>
              <p className="text-sm text-[#8c8c93] mt-1">
                Sube fotos del daño inicial y el resultado final entregado por el taller. Se
                mostrarán automáticamente con el slider interactivo en la sección de Trabajos.
              </p>
            </div>

            {/* Form + Live Preview Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              {/* Form (7 cols) */}
              <form
                onSubmit={handleCreateWork}
                className="lg:col-span-7 rounded-[20px] bg-[#151517] border border-[#2a2a2e] p-6 sm:p-8 space-y-5"
              >
                <div className="flex items-center justify-between border-b border-[#2a2a2e] pb-3">
                  <h3 className="text-base font-bold text-white flex items-center gap-2">
                    <Plus className="w-4 h-4 text-[#e31b23]" />
                    <span>Añadir Nueva Reparación</span>
                  </h3>
                  <span className="text-[11px] text-[#8c8c93]">Guarda en Supabase PostgreSQL</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-[#8c8c93] mb-1.5">
                      Título del trabajo *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="Ej: Desabolladura de costado y pintura en horno"
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      className="w-full h-10 px-3.5 rounded-[12px] bg-[#1c1c1f] border border-[#2a2a2e] text-sm text-white focus:outline-none focus:border-[#e31b23]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-[#8c8c93] mb-1.5">
                      Vehículo *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="Ej: Toyota Hilux 2023"
                      value={vehicle}
                      onChange={(e) => setVehicle(e.target.value)}
                      className="w-full h-10 px-3.5 rounded-[12px] bg-[#1c1c1f] border border-[#2a2a2e] text-sm text-white focus:outline-none focus:border-[#e31b23]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-[#8c8c93] mb-1.5">
                      Categoría
                    </label>
                    <select
                      value={category}
                      onChange={(e) => setCategory(e.target.value)}
                      className="w-full h-10 px-3.5 rounded-[12px] bg-[#1c1c1f] border border-[#2a2a2e] text-sm text-white focus:outline-none focus:border-[#e31b23]"
                    >
                      <option value="bodywork">Chapa (Desabolladura)</option>
                      <option value="paint">Pintura al Horno</option>
                      <option value="polishing">Pulido y Detailing</option>
                      <option value="wheels">Restauración de Llantas</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-[#8c8c93] mb-1.5">
                      Tiempo de entrega
                    </label>
                    <input
                      type="text"
                      placeholder="Ej: 3 días hábiles"
                      value={repairTime}
                      onChange={(e) => setRepairTime(e.target.value)}
                      className="w-full h-10 px-3.5 rounded-[12px] bg-[#1c1c1f] border border-[#2a2a2e] text-sm text-white focus:outline-none focus:border-[#e31b23]"
                    />
                  </div>
                </div>

                {/* Photo URLs */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-[#8c8c93] mb-1.5">
                      Foto "Antes" (URL) *
                    </label>
                    <input
                      type="url"
                      required
                      placeholder="https://... o enlace a foto de daño"
                      value={beforeImage}
                      onChange={(e) => setBeforeImage(e.target.value)}
                      className="w-full h-10 px-3.5 rounded-[12px] bg-[#1c1c1f] border border-[#2a2a2e] text-sm text-white focus:outline-none focus:border-[#e31b23]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-[#8c8c93] mb-1.5">
                      Foto "Después" (URL) *
                    </label>
                    <input
                      type="url"
                      required
                      placeholder="https://... o enlace a foto restaurada"
                      value={afterImage}
                      onChange={(e) => setAfterImage(e.target.value)}
                      className="w-full h-10 px-3.5 rounded-[12px] bg-[#1c1c1f] border border-[#2a2a2e] text-sm text-white focus:outline-none focus:border-[#e31b23]"
                    />
                  </div>
                </div>

                {/* Description */}
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#8c8c93] mb-1.5">
                    Detalle del procedimiento aplicado (Opcional)
                  </label>
                  <textarea
                    rows={2}
                    placeholder="Ej: Tracción con spotter en chapa, aplicación de fondo epóxico y 2 manos de barniz PPG secado en horno a 60°C..."
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-[12px] bg-[#1c1c1f] border border-[#2a2a2e] text-sm text-white focus:outline-none focus:border-[#e31b23]"
                  />
                </div>

                <button
                  type="submit"
                  disabled={isSaving}
                  className="w-full h-11 rounded-full font-bold text-xs uppercase tracking-wider text-white bg-[#e31b23] hover:bg-[#c4161d] transition-all disabled:opacity-50"
                >
                  {isSaving ? "Guardando en Supabase..." : "Publicar caso en la web"}
                </button>
              </form>

              {/* Live Preview (5 cols) */}
              <div className="lg:col-span-5 rounded-[20px] bg-[#151517] border border-[#2a2a2e] p-6 space-y-4">
                <div className="flex items-center justify-between border-b border-[#2a2a2e] pb-3">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-[#8c8c93]">
                    Vista Previa del Slider
                  </h3>
                  <span className="text-[11px] text-[#e31b23] font-semibold">
                    Simulación en vivo
                  </span>
                </div>

                {/* Simulated Before/After Slider */}
                <div className="relative w-full aspect-[4/3] rounded-[16px] overflow-hidden bg-[#101012] border border-[#2a2a2e] select-none">
                  {beforeImage ? (
                    <img
                      src={beforeImage}
                      alt="Antes"
                      className="absolute inset-0 w-full h-full object-cover"
                    />
                  ) : (
                    <div className="absolute inset-0 flex flex-col items-center justify-center text-[#5e5e66] text-xs">
                      <ImageIcon className="w-8 h-8 mb-2" />
                      <span>Ingresa la URL de la foto Antes</span>
                    </div>
                  )}

                  {afterImage && (
                    <div
                      className="absolute inset-0 w-full h-full overflow-hidden"
                      style={{ clipPath: `inset(0 calc(100% - ${previewSlider}%) 0 0)` }}
                    >
                      <img
                        src={afterImage}
                        alt="Después"
                        className="absolute inset-0 w-full h-full object-cover"
                      />
                    </div>
                  )}

                  {/* Badges */}
                  <span className="absolute top-3 left-3 text-[10px] font-bold px-2 py-0.5 rounded bg-white text-black">
                    ANTES
                  </span>
                  <span className="absolute top-3 right-3 text-[10px] font-bold px-2 py-0.5 rounded bg-[#e31b23] text-white">
                    DESPUÉS
                  </span>

                  {/* Slider Control Line */}
                  <div
                    className="absolute inset-y-0 w-0.5 bg-white flex items-center justify-center"
                    style={{ left: `${previewSlider}%` }}
                  >
                    <div className="w-6 h-6 -ml-3 rounded-full bg-white text-black flex items-center justify-center shadow-lg">
                      <SlidersHorizontal className="w-3 h-3 text-black" />
                    </div>
                  </div>
                </div>

                {/* Range bar to test slider */}
                <div>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={previewSlider}
                    onChange={(e) => setPreviewSlider(Number(e.target.value))}
                    className="w-full accent-[#e31b23]"
                  />
                  <div className="flex justify-between text-[10px] text-[#8c8c93] mt-1">
                    <span>100% Antes</span>
                    <span>50% Split</span>
                    <span>100% Después</span>
                  </div>
                </div>

                <div className="pt-2">
                  <h4 className="text-sm font-bold text-white">{title || "Título de ejemplo"}</h4>
                  <p className="text-xs text-[#8c8c93]">{vehicle || "Vehículo ejemplo"}</p>
                </div>
              </div>
            </div>

            {/* List of Published Works in Supabase */}
            <div className="space-y-4 pt-6 border-t border-[#2a2a2e]">
              <h3 className="text-xl font-bold text-white">
                Casos publicados en base de datos ({works.length})
              </h3>

              {isLoadingWorks ? (
                <p className="text-xs text-[#8c8c93]">Cargando trabajos desde Supabase...</p>
              ) : works.length === 0 ? (
                <div className="p-8 rounded-[16px] bg-[#151517] border border-[#2a2a2e] text-center text-xs text-[#8c8c93]">
                  Aún no has añadido reparaciones a la base de datos de Supabase. Añade la primera arriba para que se refleje de inmediato en la web.
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                  {works.map((item) => (
                    <div
                      key={item.id}
                      className="rounded-[16px] bg-[#151517] border border-[#2a2a2e] p-3 flex flex-col justify-between"
                    >
                      <div className="aspect-[4/3] rounded-[10px] overflow-hidden relative mb-2.5">
                        <img
                          src={item.afterImage}
                          alt={item.title}
                          className="w-full h-full object-cover"
                        />
                        <span className="absolute top-2 right-2 text-[9px] font-bold px-1.5 py-0.5 rounded bg-[#e31b23] text-white">
                          DESPUÉS
                        </span>
                      </div>
                      <div>
                        <h5 className="text-xs font-bold text-white line-clamp-1">{item.title}</h5>
                        <p className="text-[11px] text-[#8c8c93]">{item.vehicle}</p>
                      </div>
                      <div className="pt-3 flex items-center justify-between border-t border-[#2a2a2e] mt-3">
                        <span className="text-[10px] text-[#5e5e66]">{item.repairTime}</span>
                        <button
                          onClick={() => handleDeleteWork(item.id)}
                          className="text-[#8c8c93] hover:text-[#e31b23] p-1 rounded"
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
                <h1 className="text-3xl font-extrabold text-white tracking-tight">
                  Gestión de Citas y Recepciones
                </h1>
                <p className="text-sm text-[#8c8c93] mt-1">
                  Revisa las valoraciones y reservas generadas por los clientes a través del sitio web.
                </p>
              </div>

              <button
                onClick={loadData}
                className="h-9 px-4 rounded-full text-xs font-semibold bg-[#1c1c1f] border border-[#2a2a2e] text-[#f4f4f5] hover:border-white transition-colors self-start sm:self-auto"
              >
                Actualizar lista
              </button>
            </div>

            {isLoadingApps ? (
              <p className="text-xs text-[#8c8c93]">Cargando citas desde Supabase...</p>
            ) : appointments.length === 0 ? (
              <div className="p-12 rounded-[22px] bg-[#151517] border border-[#2a2a2e] text-center space-y-3">
                <Calendar className="w-10 h-10 text-[#5e5e66] mx-auto" />
                <h3 className="text-base font-bold text-white">No hay citas registradas todavía</h3>
                <p className="text-xs text-[#8c8c93] max-w-sm mx-auto">
                  Las reservas realizadas por los usuarios en el paso 3 de la web aparecerán aquí en tiempo real.
                </p>
              </div>
            ) : (
              <div className="rounded-[22px] bg-[#151517] border border-[#2a2a2e] overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-[#1c1c1f] text-[#8c8c93] uppercase font-bold tracking-wider border-b border-[#2a2a2e]">
                      <tr>
                        <th className="py-3 px-4">Fecha & Hora</th>
                        <th className="py-3 px-4">Cliente</th>
                        <th className="py-3 px-4">Vehículo & Patente</th>
                        <th className="py-3 px-4">Servicio / Detalle</th>
                        <th className="py-3 px-4">Estado</th>
                        <th className="py-3 px-4 text-right">Acciones</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#2a2a2e]">
                      {appointments.map((app) => (
                        <tr key={app.id} className="hover:bg-white/[0.02] transition-colors">
                          <td className="py-3.5 px-4 font-bold text-white whitespace-nowrap">
                            {new Date(app.date).toLocaleDateString("es-CL")} ·{" "}
                            {new Date(app.date).toLocaleTimeString("es-CL", {
                              hour: "2-digit",
                              minute: "2-digit",
                            })}
                          </td>
                          <td className="py-3.5 px-4">
                            <p className="font-semibold text-white">{app.clientName}</p>
                            <p className="text-[#8c8c93]">{app.clientPhone}</p>
                          </td>
                          <td className="py-3.5 px-4">
                            <span className="font-mono font-bold text-[#e31b23] bg-[#e31b23]/10 px-1.5 py-0.5 rounded border border-[#e31b23]/20">
                              {app.plateNumber}
                            </span>
                            <span className="ml-2 text-white">{app.brandModel || "-"}</span>
                          </td>
                          <td className="py-3.5 px-4 text-[#8c8c93] max-w-xs truncate">
                            {app.service?.name || app.notes || "Inspección general"}
                          </td>
                          <td className="py-3.5 px-4">
                            <select
                              value={app.status}
                              onChange={(e) => handleStatusChange(app.id, e.target.value)}
                              className="bg-[#1c1c1f] border border-[#2a2a2e] text-xs font-semibold rounded-lg px-2.5 py-1 text-white focus:outline-none focus:border-[#e31b23]"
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
                              )},%20te%20escribimos%20de%20Quality%20Maule%20sobre%20tu%20cita.`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold text-white bg-emerald-600 hover:bg-emerald-500 transition-colors"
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
