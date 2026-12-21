"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import {
  Calendar,
  CalendarDays,
  List,
  Image as ImageIcon,
  Plus,
  Trash2,
  Clock,
  Phone,
  ArrowLeft,
  SlidersHorizontal,
  Wrench,
  Pencil,
  Check,
  X,
  Eye,
  EyeOff,
  RefreshCw,
  LogOut,
  Users,
  ShieldCheck,
  Upload,
  Loader2,
  Sparkles,
  TrendingUp,
  ClipboardCheck,
  WifiOff,
  MoreHorizontal,
} from "lucide-react";
import {
  optimizeImageFile,
  formatBytes,
  type OptimizedImageResult,
} from "@/lib/imageOptimizer";
import {
  logoutAdminAction,
  listTeamUsersAction,
  createTeamUserAction,
  updateTeamUserAccessAction,
  deleteTeamUserAction,
} from "@/app/actions/auth";
import type { AdminSessionUser } from "@/lib/adminAuth";
import {
  ALL_ADMIN_VIEWS,
  ADMIN_VIEW_META,
  DEFAULT_ROLE_VIEWS,
  type AdminRole,
  type AdminViewKey,
} from "@/lib/adminPermissions";
import {
  getShowcaseWorks,
  createShowcaseWork,
  deleteShowcaseWork,
  getAppointments,
  updateAppointmentStatus,
  deleteAppointment,
  getAllServicesAdmin,
  createServiceAdmin,
  updateServiceAdmin,
  deleteServiceAdmin,
} from "@/app/actions/admin";
import { ThemeToggle } from "@/components/ThemeToggle";
import { AdminWorksSkeleton, AdminAppointmentsSkeleton } from "@/components/Skeletons";
import { AdminSectionPhotosManager } from "./AdminSectionPhotosManager";
import { AdminGerenciaReports } from "./AdminGerenciaReports";
import { AdminDamageEvaluation } from "./AdminDamageHub";
import { AdminReceptionWorkspace } from "./AdminReceptionWorkspace";
import { PwaInstallControl } from "@/components/pwa/PwaInstallControl";
import { BOOKING_CATEGORIES, formatCLP, type BookingCategoryKey } from "@/lib/defaultServices";

export function AdminDashboard({ adminUser }: { adminUser: AdminSessionUser }) {
  const router = useRouter();
  const isSuperAdmin = adminUser.role === "super_admin";
  const isGerencia = adminUser.role === "gerencia";
  const isRecepcion = adminUser.role === "recepcion";
  const allowedViews = adminUser.allowedViews || DEFAULT_ROLE_VIEWS[adminUser.role];
  const canViewAppointments = isSuperAdmin || allowedViews.includes("appointments");
  const canViewReports = isSuperAdmin || allowedViews.includes("reports");
  const canViewServices = isSuperAdmin || allowedViews.includes("services");
  const canViewShowcase = isSuperAdmin || allowedViews.includes("showcase");
  const canViewDamage = isSuperAdmin || allowedViews.includes("damage");

  const defaultInitialTab: "reports" | "showcase" | "services" | "appointments" | "damage" | "team" =
    isGerencia && canViewReports
      ? "reports"
      : canViewAppointments
      ? "appointments"
      : canViewReports
      ? "reports"
      : canViewServices
      ? "services"
      : canViewShowcase
      ? "showcase"
      : "reports";

  const [activeTab, setActiveTab] = useState<
    "reports" | "showcase" | "services" | "appointments" | "damage" | "team"
  >(defaultInitialTab);
  const [createBookingSignal, setCreateBookingSignal] = useState(0);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [isOnline, setIsOnline] = useState(true);
  const [mobileMoreOpen, setMobileMoreOpen] = useState(false);
  const [adminToast, setAdminToast] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  const showToast = (type: "success" | "error", message: string) => {
    setAdminToast({ type, message });
  };

  useEffect(() => {
    if (!adminToast) return;
    const t = setTimeout(() => setAdminToast(null), 4000);
    return () => clearTimeout(t);
  }, [adminToast]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    setIsOnline(navigator.onLine);
    const goOnline = () => setIsOnline(true);
    const goOffline = () => setIsOnline(false);
    window.addEventListener("online", goOnline);
    window.addEventListener("offline", goOffline);
    return () => {
      window.removeEventListener("online", goOnline);
      window.removeEventListener("offline", goOffline);
    };
  }, []);

  // Super Admin Team & Permissions state
  const [teamUsers, setTeamUsers] = useState<any[]>([]);
  const [isLoadingTeam, setIsLoadingTeam] = useState(false);
  const [newUserEmail, setNewUserEmail] = useState("");
  const [newUserName, setNewUserName] = useState("");
  const [newUserPass, setNewUserPass] = useState("");
  const [newUserRole, setNewUserRole] = useState<AdminRole>("recepcion");
  const [newUserPermissions, setNewUserPermissions] = useState<AdminViewKey[]>(
    DEFAULT_ROLE_VIEWS.recepcion
  );
  const [isSavingUser, setIsSavingUser] = useState(false);
  const [updatingUserId, setUpdatingUserId] = useState<string | null>(null);

  const handleLogout = async () => {
    setIsLoggingOut(true);
    await logoutAdminAction();
    router.refresh();
  };

  // Showcase state
  const [works, setWorks] = useState<any[]>([]);
  const [isLoadingWorks, setIsLoadingWorks] = useState(true);
  const [photosSubTab, setPhotosSubTab] = useState<"repairs" | "services_cards">("repairs");

  // New Case Form (Device Upload + Auto WebP Optimization)
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("bodywork");
  const [vehicle, setVehicle] = useState("");
  const [repairTime, setRepairTime] = useState("3 días hábiles");
  const [beforeOptimized, setBeforeOptimized] = useState<OptimizedImageResult | null>(null);
  const [afterOptimized, setAfterOptimized] = useState<OptimizedImageResult | null>(null);
  const [isOptimizingBefore, setIsOptimizingBefore] = useState(false);
  const [isOptimizingAfter, setIsOptimizingAfter] = useState(false);
  const [uploadStatus, setUploadStatus] = useState<string | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [description, setDescription] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  const beforePreview = beforeOptimized?.previewUrl || "";
  const afterPreview = afterOptimized?.previewUrl || "";

  // Preview slider position & auto-preview
  const [previewSlider, setPreviewSlider] = useState(50);
  const [autoPreview, setAutoPreview] = useState(true);

  // Services Catalog state
  const [servicesList, setServicesList] = useState<any[]>([]);
  const [isLoadingServices, setIsLoadingServices] = useState(true);
  const [serviceCatFilter, setServiceCatFilter] = useState<"ALL" | BookingCategoryKey>("ALL");
  const [svcName, setSvcName] = useState("");
  const [svcCategory, setSvcCategory] = useState<BookingCategoryKey>("MECANICA");
  const [svcPrice, setSvcPrice] = useState("");
  const [svcDurationLabel, setSvcDurationLabel] = useState("60 min");
  const [svcDurationMin, setSvcDurationMin] = useState("60");
  const [svcDesc, setSvcDesc] = useState("");
  const [isSavingSvc, setIsSavingSvc] = useState(false);

  // Inline edit state for services
  const [editingSvcId, setEditingSvcId] = useState<string | null>(null);
  const [editSvcForm, setEditSvcForm] = useState<{
    name: string;
    category: BookingCategoryKey;
    priceFrom: string;
    durationLabel: string;
    durationMin: string;
    description: string;
  }>({
    name: "",
    category: "MECANICA",
    priceFrom: "",
    durationLabel: "",
    durationMin: "60",
    description: "",
  });

  // Appointments state
  const [appointments, setAppointments] = useState<any[]>([]);
  const [isLoadingApps, setIsLoadingApps] = useState(true);

  useEffect(() => {
    if (!autoPreview || (!beforePreview && !afterPreview)) return;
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
  }, [autoPreview, beforePreview, afterPreview]);

  const loadData = async () => {
    setIsLoadingWorks(canViewShowcase);
    setIsLoadingServices(canViewServices || canViewAppointments);
    setIsLoadingApps(canViewAppointments);

    const [resWorks, resServices, resApps] = await Promise.all([
      canViewShowcase ? getShowcaseWorks() : Promise.resolve({ success: false, data: [] }),
      canViewServices || canViewAppointments
        ? getAllServicesAdmin()
        : Promise.resolve({ success: false, data: [] }),
      canViewAppointments ? getAppointments() : Promise.resolve({ success: false, data: [] }),
    ]);

    if (resWorks.success) setWorks(resWorks.data || []);
    setIsLoadingWorks(false);

    if (resServices.success) setServicesList(resServices.data || []);
    setIsLoadingServices(false);

    if (resApps.success) setAppointments(resApps.data || []);
    setIsLoadingApps(false);

    if (isSuperAdmin) {
      setIsLoadingTeam(true);
      const resTeam = await listTeamUsersAction();
      if (resTeam.success) setTeamUsers(resTeam.data || []);
      setIsLoadingTeam(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // --- Showcase handlers (Client WebP optimization + Supabase Storage upload) ---
  const handlePickImage = async (kind: "before" | "after", file: File | null | undefined) => {
    if (!file) return;
    setUploadError(null);

    if (!file.type.startsWith("image/")) {
      setUploadError("Por favor selecciona un archivo de imagen válido (JPG, PNG, HEIC/WebP).");
      return;
    }

    if (kind === "before") setIsOptimizingBefore(true);
    else setIsOptimizingAfter(true);

    try {
      const optimized = await optimizeImageFile(file, 1400, 0.82);
      if (kind === "before") {
        if (beforeOptimized?.previewUrl) URL.revokeObjectURL(beforeOptimized.previewUrl);
        setBeforeOptimized(optimized);
      } else {
        if (afterOptimized?.previewUrl) URL.revokeObjectURL(afterOptimized.previewUrl);
        setAfterOptimized(optimized);
      }
    } catch (err) {
      setUploadError(
        err instanceof Error ? err.message : "No se pudo procesar la imagen seleccionada."
      );
    } finally {
      if (kind === "before") setIsOptimizingBefore(false);
      else setIsOptimizingAfter(false);
    }
  };

  const uploadOptimizedFile = async (file: File, kind: "before" | "after"): Promise<string> => {
    const fd = new FormData();
    fd.append("file", file);
    fd.append("kind", kind);

    const res = await fetch("/api/admin/upload", {
      method: "POST",
      body: fd,
    });
    const json = await res.json();
    if (!res.ok || !json.success || !json.url) {
      throw new Error(json.error || `Error subiendo foto ${kind}`);
    }
    return json.url as string;
  };

  const handleCreateWork = async (e: React.FormEvent) => {
    e.preventDefault();
    setUploadError(null);

    if (!beforeOptimized || !afterOptimized || !title.trim() || !vehicle.trim()) {
      setUploadError(
        "Completa título, vehículo y selecciona las fotos de Antes y Después desde tu dispositivo."
      );
      return;
    }

    setIsSaving(true);
    try {
      setUploadStatus("Subiendo fotos optimizadas a Supabase Storage...");
      const [beforeUrl, afterUrl] = await Promise.all([
        uploadOptimizedFile(beforeOptimized.file, "before"),
        uploadOptimizedFile(afterOptimized.file, "after"),
      ]);

      setUploadStatus("Guardando reparación en base de datos...");
      const res = await createShowcaseWork({
        title: title.trim(),
        category,
        vehicle: vehicle.trim(),
        repairTime,
        beforeImage: beforeUrl,
        afterImage: afterUrl,
        description,
      });

      if (res.success) {
        if (beforeOptimized.previewUrl) URL.revokeObjectURL(beforeOptimized.previewUrl);
        if (afterOptimized.previewUrl) URL.revokeObjectURL(afterOptimized.previewUrl);
        setTitle("");
        setVehicle("");
        setBeforeOptimized(null);
        setAfterOptimized(null);
        setDescription("");
        loadData();
      } else {
        setUploadError(res.error || "Error al guardar la reparación.");
      }
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : "Error subiendo las imágenes.");
    } finally {
      setUploadStatus(null);
      setIsSaving(false);
    }
  };

  const handleDeleteWork = async (id: string) => {
    if (confirm("¿Seguro que deseas eliminar este caso de Antes / Después?")) {
      await deleteShowcaseWork(id);
      loadData();
    }
  };

  // --- Services CRUD handlers ---
  const handleCreateService = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!svcName.trim() || !svcDesc.trim()) {
      showToast("error", "Completa el nombre y la descripción del servicio.");
      return;
    }
    setIsSavingSvc(true);
    const parsedPrice = svcPrice.trim() ? parseInt(svcPrice.replace(/\D/g, ""), 10) : null;
    const res = await createServiceAdmin({
      name: svcName,
      category: svcCategory,
      description: svcDesc,
      priceFrom: parsedPrice && !isNaN(parsedPrice) ? parsedPrice : null,
      durationMin: parseInt(svcDurationMin, 10) || 60,
      durationLabel: svcDurationLabel || `${svcDurationMin} min`,
    });
    setIsSavingSvc(false);
    if (res.success) {
      setSvcName("");
      setSvcPrice("");
      setSvcDurationLabel("60 min");
      setSvcDurationMin("60");
      setSvcDesc("");
      loadData();
    } else {
      showToast("error", res.error || "Error al crear servicio");
    }
  };

  const startEditService = (svc: any) => {
    setEditingSvcId(svc.id);
    setEditSvcForm({
      name: svc.name,
      category: (["MECANICA", "MANTENIMIENTO", "DESABOLLADURA", "PINTURA"].includes(svc.category)
        ? svc.category
        : "MECANICA") as BookingCategoryKey,
      priceFrom: svc.priceFrom ? String(svc.priceFrom) : "",
      durationLabel: svc.durationLabel || `${svc.durationMin} min`,
      durationMin: String(svc.durationMin || 60),
      description: svc.description || "",
    });
  };

  const saveEditService = async (id: string) => {
    const parsedPrice = editSvcForm.priceFrom.trim()
      ? parseInt(editSvcForm.priceFrom.replace(/\D/g, ""), 10)
      : null;

    const res = await updateServiceAdmin(id, {
      name: editSvcForm.name,
      category: editSvcForm.category,
      description: editSvcForm.description,
      priceFrom: parsedPrice && !isNaN(parsedPrice) ? parsedPrice : null,
      durationMin: parseInt(editSvcForm.durationMin, 10) || 60,
      durationLabel: editSvcForm.durationLabel,
    });
    if (res.success) {
      setEditingSvcId(null);
      loadData();
    } else {
      showToast("error", res.error || "Error al actualizar");
    }
  };

  const toggleServiceActive = async (svc: any) => {
    await updateServiceAdmin(svc.id, { active: !svc.active });
    loadData();
  };

  const handleDeleteService = async (id: string) => {
    if (confirm("¿Deseas eliminar este servicio del catálogo de reservas?")) {
      const res = await deleteServiceAdmin(id);
      if (res.softDeleted && res.message) {
        showToast("success", res.message);
      }
      loadData();
    }
  };

  // --- Appointments handlers ---
  const handleStatusChange = async (id: string, newStatus: any) => {
    await updateAppointmentStatus(id, newStatus);
    loadData();
  };

  const handleDeleteAppointment = async (id: string) => {
    if (confirm("¿Seguro que deseas eliminar esta cita de la agenda?")) {
      await deleteAppointment(id);
      loadData();
    }
  };

  // --- Super Admin Team & Permissions Handlers ---
  const handleCreateTeamUser = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSavingUser(true);
    const res = await createTeamUserAction({
      email: newUserEmail,
      password: newUserPass,
      name: newUserName,
      role: newUserRole,
      permissions: newUserRole === "super_admin" ? DEFAULT_ROLE_VIEWS.super_admin : newUserPermissions,
    });
    setIsSavingUser(false);
    if (res.success) {
      setNewUserEmail("");
      setNewUserName("");
      setNewUserPass("");
      setNewUserRole("recepcion");
      setNewUserPermissions(DEFAULT_ROLE_VIEWS.recepcion);
      loadData();
    } else {
      showToast("error", res.error || "No se pudo crear el usuario");
    }
  };

  const handleToggleUserView = async (user: any, view: AdminViewKey) => {
    if (user.role === "super_admin" || user.id === adminUser.id) return;
    const current: AdminViewKey[] = Array.isArray(user.permissions)
      ? user.permissions
      : DEFAULT_ROLE_VIEWS[user.role as AdminRole] || [];
    const next: AdminViewKey[] = current.includes(view)
      ? current.filter((v) => v !== view)
      : [...current, view];

    // Optimistic update
    setTeamUsers((prev) =>
      prev.map((u) => (u.id === user.id ? { ...u, permissions: next } : u))
    );
    setUpdatingUserId(user.id);
    const res = await updateTeamUserAccessAction({
      userId: user.id,
      permissions: next,
    });
    setUpdatingUserId(null);
    if (!res.success) {
      showToast("error", res.error || "No se pudo actualizar el permiso");
      loadData();
    }
  };

  const handleChangeUserRole = async (user: any, nextRole: AdminRole) => {
    if (user.id === adminUser.id) return;
    const nextPerms = DEFAULT_ROLE_VIEWS[nextRole];
    setTeamUsers((prev) =>
      prev.map((u) =>
        u.id === user.id ? { ...u, role: nextRole, permissions: nextPerms } : u
      )
    );
    setUpdatingUserId(user.id);
    const res = await updateTeamUserAccessAction({
      userId: user.id,
      role: nextRole,
      permissions: nextPerms,
    });
    setUpdatingUserId(null);
    if (!res.success) {
      showToast("error", res.error || "No se pudo cambiar el rol");
      loadData();
    }
  };

  const handleDeleteTeamUser = async (id: string, email: string) => {
    if (confirm(`¿Seguro que deseas revocar el acceso a ${email}?`)) {
      const res = await deleteTeamUserAction(id);
      if (!res.success) showToast("error", res.error || "Error al eliminar usuario");
      loadData();
    }
  };

  const filteredServices =
    serviceCatFilter === "ALL"
      ? servicesList
      : servicesList.filter((s) => s.category === serviceCatFilter);

  const pendingCount = appointments.filter((a) => a.status === "PENDING").length;

  const activeAppointments = appointments.filter(
    (a) => a.status !== "CANCELLED" && a.status !== "NO_SHOW"
  );
  const liveAppointmentsCount = activeAppointments.length;
  const liveAppointmentsEstimatedRevenue = activeAppointments.reduce(
    (sum, a) => sum + (Number(a.estimatedPrice ?? a.service?.priceFrom ?? 0) || 0),
    0
  );

  const roleLabel =
    adminUser.role === "super_admin"
      ? "Super Admin"
      : adminUser.role === "gerencia"
      ? "Gerencia QM"
      : adminUser.role === "admin"
      ? "Admin Taller"
      : "Recepción QM";

  return (
    <div className="min-h-screen bg-white dark:bg-[#090d12] text-[#0f172a] dark:text-[#f8fafc] transition-colors">
      {/* Admin Top Header (Mobile-first 2-row on small screens, single-row on lg+) */}
      <header className="border-b border-[#e2e8f0] dark:border-[#1e293b] bg-[#f8fafc]/95 dark:bg-[#101620]/95 backdrop-blur-md sticky top-0 z-30 px-3 sm:px-6 pt-[max(0.75rem,env(safe-area-inset-top))] pb-3">
        <div className="max-w-[1320px] mx-auto flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
          {/* Row 1: Brand left + Quick Actions right (mobile) */}
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 sm:gap-3.5">
              <Link
                href="/"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#475569] dark:text-[#94a3b8] hover:text-[#009fe3] px-2.5 sm:px-3 py-1.5 rounded-lg bg-white dark:bg-[#161e2c] border border-[#e2e8f0] dark:border-[#1e293b] transition-colors"
                title="Volver al sitio web"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Volver a la web</span>
              </Link>

              <div className="flex items-center gap-2">
                <div className="relative h-7 w-20 sm:h-8 sm:w-24">
                  <Image
                    src="/logo-qm.png"
                    alt="QM Logo"
                    fill
                    sizes="96px"
                    className="object-contain object-left"
                  />
                </div>
                <span
                  className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded border whitespace-nowrap ${
                    isGerencia
                      ? "bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border-emerald-500/30"
                      : "bg-[#e0f2fe] dark:bg-[#009fe3]/15 text-[#009fe3] border-[#009fe3]/30"
                  }`}
                >
                  {roleLabel}
                </span>
              </div>
            </div>

            {/* Mobile-only PWA Install + Theme + Logout */}
            <div className="flex lg:hidden items-center gap-1.5">
              <PwaInstallControl />
              <ThemeToggle />
              <button
                type="button"
                onClick={handleLogout}
                disabled={isLoggingOut}
                title={`Cerrar sesión (${adminUser.email})`}
                className="inline-flex items-center justify-center w-8 h-8 rounded-full text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900/60 hover:bg-red-100 transition-colors disabled:opacity-50"
                aria-label="Cerrar sesión"
              >
                <LogOut className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Row 2 (desktop tabs; on mobile, bottom bar handles navigation cleanly) */}
          <div className="hidden lg:flex items-center justify-end gap-2.5">
            <div className="flex items-center gap-1 p-1 rounded-xl bg-white dark:bg-[#161e2c] border border-[#e2e8f0] dark:border-[#1e293b] shadow-xs">
              {canViewAppointments && (
                <button
                  onClick={() => setActiveTab("appointments")}
                  className={`relative px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap flex items-center gap-1.5 shrink-0 cursor-pointer tabular-nums ${
                    activeTab === "appointments"
                      ? "text-white"
                      : "text-[#475569] dark:text-[#94a3b8] hover:text-[#0f172a] dark:hover:text-white"
                  }`}
                >
                  {activeTab === "appointments" && (
                    <motion.span
                      layoutId="adminTabIndicator"
                      className="absolute inset-0 bg-[#009fe3] rounded-lg shadow-xs"
                      transition={{ type: "spring", stiffness: 400, damping: 32 }}
                    />
                  )}
                  <CalendarDays className="w-3.5 h-3.5 relative z-10" />
                  <span className="relative z-10">Recepción ({appointments.length})</span>
                  {pendingCount > 0 && (
                    <span
                      className={`relative z-10 text-[10px] px-1.5 py-0.2 rounded-md font-bold ${
                        activeTab === "appointments"
                          ? "bg-white text-[#009fe3]"
                          : "bg-[#009fe3] text-white"
                      }`}
                    >
                      {pendingCount}
                    </span>
                  )}
                </button>
              )}
              {canViewReports && (
                <button
                  onClick={() => setActiveTab("reports")}
                  className={`relative px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap flex items-center gap-1.5 shrink-0 cursor-pointer ${
                    activeTab === "reports"
                      ? "text-white"
                      : "text-[#475569] dark:text-[#94a3b8] hover:text-[#0f172a] dark:hover:text-white"
                  }`}
                >
                  {activeTab === "reports" && (
                    <motion.span
                      layoutId="adminTabIndicator"
                      className="absolute inset-0 bg-[#009fe3] rounded-lg shadow-xs"
                      transition={{ type: "spring", stiffness: 400, damping: 32 }}
                    />
                  )}
                  <TrendingUp className="w-3.5 h-3.5 relative z-10" />
                  <span className="relative z-10">Reportes BI</span>
                </button>
              )}
              {canViewServices && (
                <button
                  onClick={() => setActiveTab("services")}
                  className={`relative px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap flex items-center gap-1.5 shrink-0 cursor-pointer tabular-nums ${
                    activeTab === "services"
                      ? "text-white"
                      : "text-[#475569] dark:text-[#94a3b8] hover:text-[#0f172a] dark:hover:text-white"
                  }`}
                >
                  {activeTab === "services" && (
                    <motion.span
                      layoutId="adminTabIndicator"
                      className="absolute inset-0 bg-[#009fe3] rounded-lg shadow-xs"
                      transition={{ type: "spring", stiffness: 400, damping: 32 }}
                    />
                  )}
                  <Wrench className="w-3.5 h-3.5 relative z-10" />
                  <span className="relative z-10">Servicios ({servicesList.length})</span>
                </button>
              )}
              {canViewShowcase && (
                <button
                  onClick={() => setActiveTab("showcase")}
                  className={`relative px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap flex items-center gap-1.5 shrink-0 cursor-pointer tabular-nums ${
                    activeTab === "showcase"
                      ? "text-white"
                      : "text-[#475569] dark:text-[#94a3b8] hover:text-[#0f172a] dark:hover:text-white"
                  }`}
                >
                  {activeTab === "showcase" && (
                    <motion.span
                      layoutId="adminTabIndicator"
                      className="absolute inset-0 bg-[#009fe3] rounded-lg shadow-xs"
                      transition={{ type: "spring", stiffness: 400, damping: 32 }}
                    />
                  )}
                  <ImageIcon className="w-3.5 h-3.5 relative z-10" />
                  <span className="relative z-10">Fotos ({works.length})</span>
                </button>
              )}
              {canViewDamage && (
                <button
                  onClick={() => setActiveTab("damage")}
                  className={`relative px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap flex items-center gap-1.5 shrink-0 cursor-pointer ${
                    activeTab === "damage"
                      ? "text-white"
                      : "text-[#475569] dark:text-[#94a3b8] hover:text-[#0f172a] dark:hover:text-white"
                  }`}
                >
                  {activeTab === "damage" && (
                    <motion.span
                      layoutId="adminTabIndicator"
                      className="absolute inset-0 bg-[#009fe3] rounded-lg shadow-xs"
                      transition={{ type: "spring", stiffness: 400, damping: 32 }}
                    />
                  )}
                  <ClipboardCheck className="w-3.5 h-3.5 relative z-10" />
                  <span className="relative z-10">Evaluación de daños</span>
                </button>
              )}
              {isSuperAdmin && (
                <button
                  onClick={() => setActiveTab("team")}
                  className={`relative px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap flex items-center gap-1.5 shrink-0 cursor-pointer tabular-nums ${
                    activeTab === "team"
                      ? "text-white"
                      : "text-[#475569] dark:text-[#94a3b8] hover:text-[#0f172a] dark:hover:text-white"
                  }`}
                >
                  {activeTab === "team" && (
                    <motion.span
                      layoutId="adminTabIndicator"
                      className="absolute inset-0 bg-[#009fe3] rounded-lg shadow-xs"
                      transition={{ type: "spring", stiffness: 400, damping: 32 }}
                    />
                  )}
                  <Users className="w-3.5 h-3.5 relative z-10" />
                  <span className="relative z-10">Equipo ({teamUsers.length})</span>
                </button>
              )}
            </div>

            {/* Desktop-only PWA Install + Theme + Logout */}
            <div className="flex items-center gap-2 shrink-0">
              <PwaInstallControl />
              <ThemeToggle />
              <button
                type="button"
                onClick={handleLogout}
                disabled={isLoggingOut}
                title={`Cerrar sesión (${adminUser.email})`}
                className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-lg text-xs font-semibold text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900/60 hover:bg-red-100 dark:hover:bg-red-950/60 transition-colors disabled:opacity-50 cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Salir</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Offline PWA Banner */}
      <AnimatePresence>
        {!isOnline && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="bg-amber-50 dark:bg-amber-950/40 border-b border-amber-200 dark:border-amber-800/60 px-4 py-2 text-center"
          >
            <p className="text-xs font-semibold text-amber-800 dark:text-amber-300 inline-flex items-center gap-2">
              <WifiOff className="w-3.5 h-3.5" />
              Sin conexión a internet — los cambios en vivo requieren señal para sincronizarse.
            </p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Floating Admin Toast */}
      <AnimatePresence>
        {adminToast && (
          <motion.div
            initial={{ opacity: 0, y: 16, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.98 }}
            transition={{ duration: 0.2 }}
            className="fixed bottom-20 lg:bottom-6 right-4 sm:right-6 z-50 max-w-sm"
          >
            <div
              className={`flex items-center gap-2.5 px-4 py-3 rounded-xl border shadow-lg text-xs font-semibold ${
                adminToast.type === "error"
                  ? "bg-red-50 dark:bg-red-950/90 border-red-200 dark:border-red-800 text-red-700 dark:text-red-200"
                  : "bg-emerald-50 dark:bg-emerald-950/90 border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-200"
              }`}
            >
              <span className="flex-1">{adminToast.message}</span>
              <button
                type="button"
                onClick={() => setAdminToast(null)}
                className="p-0.5 opacity-70 hover:opacity-100 cursor-pointer"
                aria-label="Cerrar notificación"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Content */}
      <main className="max-w-[1320px] mx-auto px-4 sm:px-8 pt-6 sm:pt-8 pb-24 lg:pb-12">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
          >
        {/* ==================== TAB 0: GERENCIA BI REPORTS ==================== */}
        {activeTab === "reports" && canViewReports && (
          <AdminGerenciaReports
            liveAppointmentsCount={liveAppointmentsCount}
            liveAppointmentsEstimatedRevenue={liveAppointmentsEstimatedRevenue}
            canUploadData={isSuperAdmin}
          />
        )}

        {/* ==================== TAB 1: PHOTOS (BEFORE/AFTER + LO QUE HACEMOS) ==================== */}
        {activeTab === "showcase" && canViewShowcase && (
          <div className="space-y-8 sm:space-y-10">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
              <div>
                <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0f172a] dark:text-white tracking-tight">
                  Gestor de Fotos del Taller
                </h1>
                <p className="text-sm text-[#475569] dark:text-[#94a3b8] mt-1">
                  Administra los trabajos reales Antes/Después y las 8 fotografías de la sección &quot;Lo que hacemos&quot;.
                </p>
              </div>

              {/* Sub-tab Animated Switcher */}
              <div className="inline-flex p-1 rounded-full bg-slate-100 dark:bg-[#161e2c] border border-slate-200 dark:border-slate-800 self-start md:self-auto shadow-inner">
                {[
                  { id: "repairs" as const, label: `Antes / Después (${works.length})` },
                  { id: "services_cards" as const, label: "Lo que hacemos (8)" },
                ].map((sub) => {
                  const active = photosSubTab === sub.id;
                  return (
                    <button
                      key={sub.id}
                      type="button"
                      onClick={() => setPhotosSubTab(sub.id)}
                      className={`relative px-4 py-1.5 rounded-full text-xs font-bold transition-colors whitespace-nowrap ${
                        active
                          ? "text-white"
                          : "text-[#475569] dark:text-[#94a3b8] hover:text-[#0f172a] dark:hover:text-white"
                      }`}
                    >
                      {active && (
                        <motion.div
                          layoutId="adminPhotosSubPill"
                          className="absolute inset-0 rounded-full bg-[#009fe3] shadow-sm shadow-[#009fe3]/30"
                          transition={{ type: "spring", stiffness: 380, damping: 30 }}
                        />
                      )}
                      <span className="relative z-10">{sub.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {photosSubTab === "services_cards" ? (
              <AdminSectionPhotosManager />
            ) : (
              <div className="space-y-12">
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
                      Título del Trabajo *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="Ej: Reparación choque puerta y pintura"
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      className="w-full h-10 px-3.5 rounded-[12px] bg-white dark:bg-[#161e2c] border border-[#e2e8f0] dark:border-[#1e293b] text-sm text-[#0f172a] dark:text-[#f8fafc] focus:outline-none focus:border-[#009fe3]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-[#475569] dark:text-[#94a3b8] mb-1.5">
                      Vehículo (Marca / Modelo) *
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

                {/* Device Image Uploaders with Automatic WebP Optimization */}
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-bold uppercase tracking-wider text-[#475569] dark:text-[#94a3b8]">
                      Fotos desde tu dispositivo *
                    </span>
                    <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#009fe3] bg-[#009fe3]/10 px-2.5 py-0.5 rounded-full">
                      <Sparkles className="w-3 h-3" />
                      <span>Compresión automática WebP</span>
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {/* Dropzone ANTES */}
                    <div
                      onDragOver={(e) => e.preventDefault()}
                      onDrop={(e) => {
                        e.preventDefault();
                        handlePickImage("before", e.dataTransfer.files?.[0]);
                      }}
                      className="relative rounded-[16px] border-2 border-dashed border-slate-300 dark:border-slate-700 hover:border-[#009fe3] bg-white dark:bg-[#161e2c] transition-colors overflow-hidden"
                    >
                      <label className="block cursor-pointer p-4">
                        <input
                          type="file"
                          accept="image/*"
                          className="sr-only"
                          onChange={(e) => {
                            handlePickImage("before", e.target.files?.[0]);
                            e.target.value = "";
                          }}
                        />

                        {isOptimizingBefore ? (
                          <div className="h-36 flex flex-col items-center justify-center gap-2 text-xs font-bold text-[#009fe3]">
                            <Loader2 className="w-6 h-6 animate-spin" />
                            <span>Optimizando foto Antes...</span>
                          </div>
                        ) : beforeOptimized ? (
                          <div className="space-y-2.5">
                            <div className="relative aspect-[4/3] rounded-xl overflow-hidden bg-slate-200 dark:bg-slate-900">
                              <img
                                src={beforeOptimized.previewUrl}
                                alt="Preview Antes"
                                className="w-full h-full object-cover"
                              />
                              <span className="absolute top-2 left-2 text-[10px] font-black px-2 py-0.5 rounded bg-[#2d3139] text-white">
                                ANTES
                              </span>
                            </div>
                            <div className="flex items-center justify-between text-[11px]">
                              <span className="font-bold text-emerald-600 dark:text-emerald-400">
                                {formatBytes(beforeOptimized.originalSize)} →{" "}
                                {formatBytes(beforeOptimized.optimizedSize)} (
                                {beforeOptimized.format.toUpperCase()})
                              </span>
                              <span className="text-[#009fe3] font-bold underline">Cambiar</span>
                            </div>
                          </div>
                        ) : (
                          <div className="h-36 flex flex-col items-center justify-center text-center gap-2">
                            <div className="w-11 h-11 rounded-2xl bg-[#2d3139] text-white flex items-center justify-center shadow-sm">
                              <Upload className="w-5 h-5" />
                            </div>
                            <div>
                              <p className="text-xs font-black text-[#0f172a] dark:text-white">
                                Subir Foto &quot;ANTES&quot;
                              </p>
                              <p className="text-[11px] text-[#64748b] dark:text-[#94a3b8]">
                                Toca para elegir o arrastra aquí
                              </p>
                            </div>
                          </div>
                        )}
                      </label>

                      {beforeOptimized && (
                        <button
                          type="button"
                          onClick={() => {
                            URL.revokeObjectURL(beforeOptimized.previewUrl);
                            setBeforeOptimized(null);
                          }}
                          className="absolute top-2 right-2 w-7 h-7 rounded-full bg-black/65 text-white flex items-center justify-center hover:bg-red-500 transition-colors"
                          title="Quitar foto Antes"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>

                    {/* Dropzone DESPUÉS */}
                    <div
                      onDragOver={(e) => e.preventDefault()}
                      onDrop={(e) => {
                        e.preventDefault();
                        handlePickImage("after", e.dataTransfer.files?.[0]);
                      }}
                      className="relative rounded-[16px] border-2 border-dashed border-slate-300 dark:border-slate-700 hover:border-[#009fe3] bg-white dark:bg-[#161e2c] transition-colors overflow-hidden"
                    >
                      <label className="block cursor-pointer p-4">
                        <input
                          type="file"
                          accept="image/*"
                          className="sr-only"
                          onChange={(e) => {
                            handlePickImage("after", e.target.files?.[0]);
                            e.target.value = "";
                          }}
                        />

                        {isOptimizingAfter ? (
                          <div className="h-36 flex flex-col items-center justify-center gap-2 text-xs font-bold text-[#009fe3]">
                            <Loader2 className="w-6 h-6 animate-spin" />
                            <span>Optimizando foto Después...</span>
                          </div>
                        ) : afterOptimized ? (
                          <div className="space-y-2.5">
                            <div className="relative aspect-[4/3] rounded-xl overflow-hidden bg-slate-200 dark:bg-slate-900">
                              <img
                                src={afterOptimized.previewUrl}
                                alt="Preview Después"
                                className="w-full h-full object-cover"
                              />
                              <span className="absolute top-2 right-2 text-[10px] font-black px-2 py-0.5 rounded bg-[#009fe3] text-white">
                                DESPUÉS
                              </span>
                            </div>
                            <div className="flex items-center justify-between text-[11px]">
                              <span className="font-bold text-emerald-600 dark:text-emerald-400">
                                {formatBytes(afterOptimized.originalSize)} →{" "}
                                {formatBytes(afterOptimized.optimizedSize)} (
                                {afterOptimized.format.toUpperCase()})
                              </span>
                              <span className="text-[#009fe3] font-bold underline">Cambiar</span>
                            </div>
                          </div>
                        ) : (
                          <div className="h-36 flex flex-col items-center justify-center text-center gap-2">
                            <div className="w-11 h-11 rounded-2xl bg-[#009fe3] text-white flex items-center justify-center shadow-sm">
                              <Upload className="w-5 h-5" />
                            </div>
                            <div>
                              <p className="text-xs font-black text-[#0f172a] dark:text-white">
                                Subir Foto &quot;DESPUÉS&quot;
                              </p>
                              <p className="text-[11px] text-[#64748b] dark:text-[#94a3b8]">
                                Toca para elegir o arrastra aquí
                              </p>
                            </div>
                          </div>
                        )}
                      </label>

                      {afterOptimized && (
                        <button
                          type="button"
                          onClick={() => {
                            URL.revokeObjectURL(afterOptimized.previewUrl);
                            setAfterOptimized(null);
                          }}
                          className="absolute top-2 right-2 w-7 h-7 rounded-full bg-black/65 text-white flex items-center justify-center hover:bg-red-500 transition-colors"
                          title="Quitar foto Después"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>

                  {uploadError && (
                    <div className="p-3 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-300 text-xs font-semibold">
                      {uploadError}
                    </div>
                  )}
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
                    className="w-full px-3.5 py-2 rounded-[12px] bg-white dark:bg-[#161e2c] border border-[#e2e8f0] dark:border-[#1e293b] text-base sm:text-sm text-[#0f172a] dark:text-[#f8fafc] focus:outline-none focus:border-[#009fe3]"
                  />
                </div>

                <button
                  type="submit"
                  disabled={isSaving || isOptimizingBefore || isOptimizingAfter}
                  className="w-full h-12 rounded-full font-bold text-xs uppercase tracking-wider text-white bg-[#009fe3] hover:bg-[#0088c6] shadow-md shadow-[#009fe3]/25 transition-all disabled:opacity-50 inline-flex items-center justify-center gap-2"
                >
                  {isSaving ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>{uploadStatus || "Guardando..."}</span>
                    </>
                  ) : (
                    <span>Publicar caso en la web</span>
                  )}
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
                  {beforePreview ? (
                    <img
                      src={beforePreview}
                      alt="Antes"
                      className="absolute inset-0 w-full h-full object-cover"
                    />
                  ) : (
                    <div className="absolute inset-0 flex flex-col items-center justify-center text-[#94a3b8] text-xs px-4 text-center">
                      <ImageIcon className="w-8 h-8 mb-2" />
                      <span>Selecciona las fotos Antes y Después para ver la animación en vivo</span>
                    </div>
                  )}

                  {afterPreview && (
                    <div
                      className="absolute inset-0 w-full h-full overflow-hidden"
                      style={{ clipPath: `inset(0 0 0 ${previewSlider}%)` }}
                    >
                      <img
                        src={afterPreview}
                        alt="Después"
                        className="absolute inset-0 w-full h-full object-cover"
                      />
                    </div>
                  )}

                  <span className="absolute top-3 left-3 text-[10px] font-bold px-2 py-0.5 rounded bg-[#2d3139] text-white">
                    ANTES
                  </span>
                  <span className="absolute top-3 right-3 text-[10px] font-bold px-2 py-0.5 rounded bg-[#009fe3] text-white">
                    DESPUÉS
                  </span>

                  <div
                    className="absolute inset-y-0 w-0.5 bg-white flex items-center justify-center"
                    style={{ left: `${previewSlider}%` }}
                  >
                    <div className="w-6 h-6 -ml-3 rounded-full bg-white text-black flex items-center justify-center shadow-lg">
                      <SlidersHorizontal className="w-3 h-3 text-[#009fe3]" />
                    </div>
                  </div>
                </div>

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
          </div>
        )}

        {/* ==================== TAB 2: SERVICES, PRICES & DURATION MANAGER ==================== */}
        {activeTab === "services" && canViewServices && (
          <div className="space-y-10">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div>
                <h1 className="text-3xl font-extrabold text-[#0f172a] dark:text-white tracking-tight">
                  Catálogo de Servicios, Precios y Tiempos
                </h1>
                <p className="text-sm text-[#475569] dark:text-[#94a3b8] mt-1">
                  Todo lo que edites aquí se actualiza al instante en el apartado de reservas de la web (Mecánica, Mantenimiento, Desabolladura y Pintura).
                </p>
              </div>
              <button
                onClick={loadData}
                className="h-9 px-4 rounded-full text-xs font-bold bg-[#f1f5f9] dark:bg-[#161e2c] border border-[#e2e8f0] dark:border-[#1e293b] text-[#2d3139] dark:text-[#f8fafc] hover:border-[#009fe3] transition-colors inline-flex items-center gap-1.5 self-start sm:self-auto"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Recargar</span>
              </button>
            </div>

            {/* Add New Service Form */}
            <form
              onSubmit={handleCreateService}
              className="rounded-[22px] bg-[#f8fafc] dark:bg-[#101620] border border-[#e2e8f0] dark:border-[#1e293b] p-6 sm:p-7 space-y-4 shadow-sm"
            >
              <div className="flex items-center justify-between border-b border-[#e2e8f0] dark:border-[#1e293b] pb-3">
                <h3 className="text-base font-bold text-[#0f172a] dark:text-white flex items-center gap-2">
                  <Wrench className="w-4 h-4 text-[#009fe3]" />
                  <span>Agregar nuevo servicio al catálogo de reservas</span>
                </h3>
                <span className="text-[11px] text-[#64748b]">Sincronizado con Supabase</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#475569] dark:text-[#94a3b8] mb-1.5">
                    Nombre del servicio *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Ej: Cambio de aceite sintético + filtro"
                    value={svcName}
                    onChange={(e) => setSvcName(e.target.value)}
                    className="w-full h-10 px-3.5 rounded-[12px] bg-white dark:bg-[#161e2c] border border-[#e2e8f0] dark:border-[#1e293b] text-sm focus:outline-none focus:border-[#009fe3]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#475569] dark:text-[#94a3b8] mb-1.5">
                    Área / Categoría *
                  </label>
                  <select
                    value={svcCategory}
                    onChange={(e) => setSvcCategory(e.target.value as BookingCategoryKey)}
                    className="w-full h-10 px-3.5 rounded-[12px] bg-white dark:bg-[#161e2c] border border-[#e2e8f0] dark:border-[#1e293b] text-sm focus:outline-none focus:border-[#009fe3]"
                  >
                    {BOOKING_CATEGORIES.map((c) => (
                      <option key={c.key} value={c.key}>
                        {c.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#475569] dark:text-[#94a3b8] mb-1.5">
                    Precio Desde (CLP)
                  </label>
                  <input
                    type="number"
                    min={0}
                    step={1000}
                    placeholder="Vacío = Según evaluación"
                    value={svcPrice}
                    onChange={(e) => setSvcPrice(e.target.value)}
                    className="w-full h-10 px-3.5 rounded-[12px] bg-white dark:bg-[#161e2c] border border-[#e2e8f0] dark:border-[#1e293b] text-sm focus:outline-none focus:border-[#009fe3]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#475569] dark:text-[#94a3b8] mb-1.5">
                    Estimación visible *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Ej: 45 min, 2 a 3 hrs, 1 día"
                    value={svcDurationLabel}
                    onChange={(e) => setSvcDurationLabel(e.target.value)}
                    className="w-full h-10 px-3.5 rounded-[12px] bg-white dark:bg-[#161e2c] border border-[#e2e8f0] dark:border-[#1e293b] text-sm focus:outline-none focus:border-[#009fe3]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#475569] dark:text-[#94a3b8] mb-1.5">
                    Minutos base
                  </label>
                  <input
                    type="number"
                    min={15}
                    step={15}
                    value={svcDurationMin}
                    onChange={(e) => setSvcDurationMin(e.target.value)}
                    className="w-full h-10 px-3.5 rounded-[12px] bg-white dark:bg-[#161e2c] border border-[#e2e8f0] dark:border-[#1e293b] text-sm focus:outline-none focus:border-[#009fe3]"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#475569] dark:text-[#94a3b8] mb-1.5">
                    Descripción breve *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Qué incluye este servicio para el cliente..."
                    value={svcDesc}
                    onChange={(e) => setSvcDesc(e.target.value)}
                    className="w-full h-10 px-3.5 rounded-[12px] bg-white dark:bg-[#161e2c] border border-[#e2e8f0] dark:border-[#1e293b] text-sm focus:outline-none focus:border-[#009fe3]"
                  />
                </div>
              </div>

              <div className="flex justify-end pt-2">
                <button
                  type="submit"
                  disabled={isSavingSvc}
                  className="h-10 px-7 rounded-full font-bold text-xs uppercase tracking-wider text-white bg-[#009fe3] hover:bg-[#0088c6] shadow-md shadow-[#009fe3]/25 transition-all disabled:opacity-50"
                >
                  {isSavingSvc ? "Guardando..." : "+ Guardar servicio"}
                </button>
              </div>
            </form>

            {/* Category Filter Pills */}
            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={() => setServiceCatFilter("ALL")}
                className={`px-4 py-1.5 rounded-full text-xs font-bold transition-all ${
                  serviceCatFilter === "ALL"
                    ? "bg-[#009fe3] text-white"
                    : "bg-slate-100 dark:bg-[#161e2c] text-[#475569] dark:text-[#94a3b8]"
                }`}
              >
                Todos ({servicesList.length})
              </button>
              {BOOKING_CATEGORIES.map((c) => {
                const count = servicesList.filter((s) => s.category === c.key).length;
                return (
                  <button
                    key={c.key}
                    onClick={() => setServiceCatFilter(c.key)}
                    className={`px-4 py-1.5 rounded-full text-xs font-bold transition-all ${
                      serviceCatFilter === c.key
                        ? "bg-[#009fe3] text-white"
                        : "bg-slate-100 dark:bg-[#161e2c] text-[#475569] dark:text-[#94a3b8]"
                    }`}
                  >
                    {c.label} ({count})
                  </button>
                );
              })}
            </div>

            {/* Services List with Inline Quick Edit */}
            {isLoadingServices ? (
              <AdminAppointmentsSkeleton />
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {filteredServices.map((svc) => {
                  const isEditing = editingSvcId === svc.id;
                  return (
                    <div
                      key={svc.id}
                      className={`rounded-[20px] border p-5 space-y-3 transition-all ${
                        svc.active
                          ? "bg-white dark:bg-[#101620] border-[#e2e8f0] dark:border-[#1e293b] shadow-sm"
                          : "bg-slate-50/60 dark:bg-[#0d121a] border-dashed border-slate-300 dark:border-slate-800 opacity-65"
                      }`}
                    >
                      {isEditing ? (
                        <div className="space-y-3">
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                            <input
                              type="text"
                              value={editSvcForm.name}
                              onChange={(e) =>
                                setEditSvcForm((f) => ({ ...f, name: e.target.value }))
                              }
                              className="h-9 px-3 rounded-lg bg-slate-50 dark:bg-[#161e2c] border border-slate-300 dark:border-slate-700 text-xs font-bold"
                              placeholder="Nombre"
                            />
                            <select
                              value={editSvcForm.category}
                              onChange={(e) =>
                                setEditSvcForm((f) => ({
                                  ...f,
                                  category: e.target.value as BookingCategoryKey,
                                }))
                              }
                              className="h-9 px-3 rounded-lg bg-slate-50 dark:bg-[#161e2c] border border-slate-300 dark:border-slate-700 text-xs font-bold"
                            >
                              {BOOKING_CATEGORIES.map((c) => (
                                <option key={c.key} value={c.key}>
                                  {c.label}
                                </option>
                              ))}
                            </select>
                            <input
                              type="number"
                              value={editSvcForm.priceFrom}
                              onChange={(e) =>
                                setEditSvcForm((f) => ({ ...f, priceFrom: e.target.value }))
                              }
                              className="h-9 px-3 rounded-lg bg-slate-50 dark:bg-[#161e2c] border border-slate-300 dark:border-slate-700 text-xs"
                              placeholder="Precio CLP (vacío = Según evaluación)"
                            />
                            <input
                              type="text"
                              value={editSvcForm.durationLabel}
                              onChange={(e) =>
                                setEditSvcForm((f) => ({ ...f, durationLabel: e.target.value }))
                              }
                              className="h-9 px-3 rounded-lg bg-slate-50 dark:bg-[#161e2c] border border-slate-300 dark:border-slate-700 text-xs"
                              placeholder="Tiempo estimado (ej: 45 min)"
                            />
                          </div>
                          <textarea
                            rows={2}
                            value={editSvcForm.description}
                            onChange={(e) =>
                              setEditSvcForm((f) => ({ ...f, description: e.target.value }))
                            }
                            className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-[#161e2c] border border-slate-300 dark:border-slate-700 text-xs"
                          />
                          <div className="flex items-center justify-end gap-2">
                            <button
                              type="button"
                              onClick={() => setEditingSvcId(null)}
                              className="h-8 px-3 rounded-full text-xs font-bold text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 inline-flex items-center gap-1"
                            >
                              <X className="w-3.5 h-3.5" />
                              Cancelar
                            </button>
                            <button
                              type="button"
                              onClick={() => saveEditService(svc.id)}
                              className="h-8 px-4 rounded-full text-xs font-bold text-white bg-[#009fe3] hover:bg-[#0088c6] inline-flex items-center gap-1"
                            >
                              <Check className="w-3.5 h-3.5" />
                              Guardar cambios
                            </button>
                          </div>
                        </div>
                      ) : (
                        <>
                          <div className="flex items-start justify-between gap-3">
                            <div>
                              <div className="flex items-center gap-2 mb-1">
                                <span className="text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full bg-[#009fe3]/10 text-[#009fe3]">
                                  {svc.category}
                                </span>
                                {!svc.active && (
                                  <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-slate-200 dark:bg-slate-800 text-slate-500">
                                    Oculto
                                  </span>
                                )}
                              </div>
                              <h4 className="text-sm font-black text-[#0f172a] dark:text-white">
                                {svc.name}
                              </h4>
                              <p className="text-xs text-[#64748b] dark:text-[#94a3b8] mt-1">
                                {svc.description}
                              </p>
                            </div>

                            <div className="flex items-center gap-1 shrink-0">
                              <button
                                onClick={() => startEditService(svc)}
                                className="p-1.5 rounded-lg text-slate-500 hover:text-[#009fe3] hover:bg-slate-100 dark:hover:bg-slate-800"
                                title="Editar precio, tiempo o nombre"
                              >
                                <Pencil className="w-3.5 h-3.5" />
                              </button>
                              <button
                                onClick={() => toggleServiceActive(svc)}
                                className="p-1.5 rounded-lg text-slate-500 hover:text-[#009fe3] hover:bg-slate-100 dark:hover:bg-slate-800"
                                title={svc.active ? "Ocultar de la web" : "Mostrar en la web"}
                              >
                                {svc.active ? (
                                  <Eye className="w-3.5 h-3.5" />
                                ) : (
                                  <EyeOff className="w-3.5 h-3.5" />
                                )}
                              </button>
                              <button
                                onClick={() => handleDeleteService(svc.id)}
                                className="p-1.5 rounded-lg text-slate-500 hover:text-red-500 hover:bg-slate-100 dark:hover:bg-slate-800"
                                title="Eliminar"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>

                          <div className="flex items-center justify-between pt-3 border-t border-slate-100 dark:border-slate-800 text-xs">
                            <span className="font-black text-[#009fe3]">
                              {formatCLP(svc.priceFrom)}
                            </span>
                            <span className="inline-flex items-center gap-1.5 font-semibold text-[#475569] dark:text-[#94a3b8]">
                              <Clock className="w-3.5 h-3.5 text-[#009fe3]" />
                              <span>{svc.durationLabel || `${svc.durationMin} min`}</span>
                            </span>
                          </div>
                        </>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* ==================== TAB 3: RECEPTION & AGENDA WORKSPACE ==================== */}
        {activeTab === "appointments" && canViewAppointments && (
          isLoadingApps ? (
            <AdminAppointmentsSkeleton />
          ) : (
            <AdminReceptionWorkspace
              appointments={appointments}
              services={servicesList}
              onStatusChange={handleStatusChange}
              onDelete={handleDeleteAppointment}
              onRefresh={loadData}
              externalOpenCreateSignal={createBookingSignal}
            />
          )
        )}

        {/* ==================== TAB: EVALUACIÓN DE DAÑOS (DyP + MECÁNICA) ==================== */}
        {activeTab === "damage" && canViewDamage && <AdminDamageEvaluation />}

        {/* ==================== TAB 4: SUPER ADMIN TEAM MANAGER ==================== */}
        {activeTab === "team" && isSuperAdmin && (
          <div className="space-y-10">
            <div>
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#009fe3]/10 text-[#009fe3] text-[10px] font-black uppercase tracking-widest mb-2">
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>Solo Super Admin · Supabase Auth</span>
              </div>
              <h1 className="text-3xl font-extrabold text-[#0f172a] dark:text-white tracking-tight">
                Usuarios y Accesos del Taller
              </h1>
              <p className="text-sm text-[#475569] dark:text-[#94a3b8] mt-1">
                Crea o revoca cuentas de acceso para la recepcionista o administradores directamente en Supabase Auth.
              </p>
            </div>

            {/* Create Staff Form */}
            <form
              onSubmit={handleCreateTeamUser}
              className="rounded-[22px] bg-[#f8fafc] dark:bg-[#101620] border border-[#e2e8f0] dark:border-[#1e293b] p-6 sm:p-7 space-y-4 shadow-sm"
            >
              <h3 className="text-base font-bold text-[#0f172a] dark:text-white flex items-center gap-2 border-b border-[#e2e8f0] dark:border-[#1e293b] pb-3">
                <Plus className="w-4 h-4 text-[#009fe3]" />
                <span>Crear cuenta de acceso</span>
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#475569] dark:text-[#94a3b8] mb-1.5">
                    Nombre *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Ej: Recepción QM"
                    value={newUserName}
                    onChange={(e) => setNewUserName(e.target.value)}
                    className="w-full h-10 px-3.5 rounded-[12px] bg-white dark:bg-[#161e2c] border border-[#e2e8f0] dark:border-[#1e293b] text-sm focus:outline-none focus:border-[#009fe3]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#475569] dark:text-[#94a3b8] mb-1.5">
                    Correo electrónico *
                  </label>
                  <input
                    type="email"
                    required
                    placeholder="recepcion@qmspa.cl"
                    value={newUserEmail}
                    onChange={(e) => setNewUserEmail(e.target.value)}
                    className="w-full h-10 px-3.5 rounded-[12px] bg-white dark:bg-[#161e2c] border border-[#e2e8f0] dark:border-[#1e293b] text-sm focus:outline-none focus:border-[#009fe3]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#475569] dark:text-[#94a3b8] mb-1.5">
                    Contraseña (mín. 6) *
                  </label>
                  <input
                    type="password"
                    required
                    minLength={6}
                    placeholder="••••••••"
                    value={newUserPass}
                    onChange={(e) => setNewUserPass(e.target.value)}
                    className="w-full h-10 px-3.5 rounded-[12px] bg-white dark:bg-[#161e2c] border border-[#e2e8f0] dark:border-[#1e293b] text-sm focus:outline-none focus:border-[#009fe3]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#475569] dark:text-[#94a3b8] mb-1.5">
                    Rol base
                  </label>
                  <select
                    value={newUserRole}
                    onChange={(e) => {
                      const nextRole = e.target.value as AdminRole;
                      setNewUserRole(nextRole);
                      setNewUserPermissions(DEFAULT_ROLE_VIEWS[nextRole]);
                    }}
                    className="w-full h-10 px-3.5 rounded-[12px] bg-white dark:bg-[#161e2c] border border-[#e2e8f0] dark:border-[#1e293b] text-sm focus:outline-none focus:border-[#009fe3]"
                  >
                    <option value="recepcion">Recepción (Solo Agenda)</option>
                    <option value="gerencia">Gerencia (Solo Reportes BI)</option>
                    <option value="admin">Admin Taller (Agenda, Servicios, Fotos)</option>
                    <option value="super_admin">Super Admin (Control Total)</option>
                  </select>
                </div>
              </div>

              {/* View permissions checkboxes when creating account */}
              <div className="pt-2 border-t border-[#e2e8f0] dark:border-[#1e293b]">
                <label className="block text-[11px] font-bold uppercase tracking-wider text-[#475569] dark:text-[#94a3b8] mb-2">
                  Vistas permitidas para este usuario
                </label>
                {newUserRole === "super_admin" ? (
                  <p className="text-xs text-[#009fe3] font-medium">
                    Super Admin tiene acceso automático a todas las vistas, carga de CSVs y gestión de equipo.
                  </p>
                ) : (
                  <div className="flex flex-wrap gap-2">
                    {ALL_ADMIN_VIEWS.map((viewKey) => {
                      const active = newUserPermissions.includes(viewKey);
                      return (
                        <button
                          key={viewKey}
                          type="button"
                          onClick={() =>
                            setNewUserPermissions((prev) =>
                              prev.includes(viewKey)
                                ? prev.filter((k) => k !== viewKey)
                                : [...prev, viewKey]
                            )
                          }
                          className={`inline-flex items-center gap-1.5 h-8 px-3 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                            active
                              ? "bg-[#009fe3] text-white border-[#009fe3]"
                              : "bg-white dark:bg-[#161e2c] text-[#475569] dark:text-[#94a3b8] border-[#e2e8f0] dark:border-[#1e293b] hover:border-[#009fe3]"
                          }`}
                        >
                          {active && <Check className="w-3.5 h-3.5" />}
                          <span>{ADMIN_VIEW_META[viewKey].label}</span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              <div className="flex justify-end pt-2">
                <button
                  type="submit"
                  disabled={isSavingUser}
                  className="h-10 px-7 rounded-full font-bold text-xs uppercase tracking-wider text-white bg-[#009fe3] hover:bg-[#0088c6] shadow-md shadow-[#009fe3]/25 transition-all disabled:opacity-50 cursor-pointer"
                >
                  {isSavingUser ? "Creando en Supabase..." : "+ Crear usuario"}
                </button>
              </div>
            </form>

            {/* Staff List + Live View Permission Toggles (Mobile Cards + Desktop Table) */}
            {isLoadingTeam ? (
              <AdminAppointmentsSkeleton />
            ) : (
              <>
                <div className="md:hidden space-y-3">
                  {teamUsers.map((u) => {
                    const userPerms: AdminViewKey[] = Array.isArray(u.permissions)
                      ? u.permissions
                      : DEFAULT_ROLE_VIEWS[u.role as AdminRole] || [];
                    const isSelf = u.id === adminUser.id;
                    const isRowBusy = updatingUserId === u.id;
                    return (
                      <div
                        key={u.id}
                        className="rounded-[18px] bg-white dark:bg-[#101620] border border-[#e2e8f0] dark:border-[#1e293b] p-4 space-y-3 shadow-sm"
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div className="min-w-0 space-y-1">
                            <div className="flex items-center gap-2">
                              <span className="text-sm font-black text-[#0f172a] dark:text-white truncate">
                                {u.name}
                              </span>
                              <span
                                className={`text-[10px] font-black uppercase px-2 py-0.5 rounded-full shrink-0 ${
                                  u.role === "super_admin"
                                    ? "bg-[#009fe3] text-white"
                                    : u.role === "gerencia"
                                    ? "bg-emerald-600 text-white"
                                    : "bg-slate-100 dark:bg-slate-800 text-[#334155] dark:text-slate-300"
                                }`}
                              >
                                {u.role}
                              </span>
                            </div>
                            <p className="text-xs text-[#64748b] dark:text-[#94a3b8] truncate">
                              {u.email}
                            </p>
                          </div>
                          {isSelf ? (
                            <span className="text-[11px] font-semibold text-slate-400 shrink-0">
                              Tú
                            </span>
                          ) : (
                            <button
                              onClick={() => handleDeleteTeamUser(u.id, u.email)}
                              className="p-2 rounded-xl text-slate-400 hover:text-red-500 bg-slate-50 dark:bg-slate-800/60 shrink-0 cursor-pointer"
                              title="Revocar acceso"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
                        </div>

                        {/* Mobile View Permission Toggles */}
                        <div className="pt-2.5 border-t border-slate-100 dark:border-slate-800 space-y-2">
                          <div className="flex items-center justify-between">
                            <span className="text-[10.5px] font-bold uppercase tracking-wider text-slate-400">
                              Permisos de vistas
                            </span>
                            {isRowBusy && <Loader2 className="w-3.5 h-3.5 animate-spin text-[#009fe3]" />}
                          </div>
                          {u.role === "super_admin" ? (
                            <span className="text-xs font-medium text-[#009fe3]">
                              Acceso total (Super Admin)
                            </span>
                          ) : (
                            <div className="flex flex-wrap gap-1.5">
                              {ALL_ADMIN_VIEWS.map((viewKey) => {
                                const enabled = userPerms.includes(viewKey);
                                return (
                                  <button
                                    key={viewKey}
                                    type="button"
                                    disabled={isRowBusy}
                                    onClick={() => handleToggleUserView(u, viewKey)}
                                    className={`inline-flex items-center gap-1 h-7 px-2.5 rounded-lg text-[11px] font-semibold border transition-colors cursor-pointer disabled:opacity-50 ${
                                      enabled
                                        ? "bg-emerald-600 text-white border-emerald-600"
                                        : "bg-slate-50 dark:bg-[#161e2c] text-slate-500 dark:text-slate-400 border-slate-200 dark:border-slate-700"
                                    }`}
                                  >
                                    {enabled && <Check className="w-3 h-3" />}
                                    <span>{ADMIN_VIEW_META[viewKey].shortLabel}</span>
                                  </button>
                                );
                              })}
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className="hidden md:block rounded-[22px] bg-white dark:bg-[#101620] border border-[#e2e8f0] dark:border-[#1e293b] overflow-hidden shadow-sm">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-[#f8fafc] dark:bg-[#161e2c] text-[#475569] dark:text-[#94a3b8] uppercase font-bold tracking-wider border-b border-[#e2e8f0] dark:border-[#1e293b]">
                      <tr>
                        <th className="py-3 px-4">Usuario</th>
                        <th className="py-3 px-4">Rol</th>
                        <th className="py-3 px-4">Vistas habilitadas (clic para activar/quitar)</th>
                        <th className="py-3 px-4">Último acceso</th>
                        <th className="py-3 px-4 text-right">Acciones</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#e2e8f0] dark:divide-[#1e293b]">
                      {teamUsers.map((u) => {
                        const userPerms: AdminViewKey[] = Array.isArray(u.permissions)
                          ? u.permissions
                          : DEFAULT_ROLE_VIEWS[u.role as AdminRole] || [];
                        const isSelf = u.id === adminUser.id;
                        const isRowBusy = updatingUserId === u.id;

                        return (
                          <tr key={u.id} className="hover:bg-slate-50 dark:hover:bg-white/[0.02]">
                            <td className="py-3.5 px-4">
                              <p className="font-bold text-[#0f172a] dark:text-white">{u.name}</p>
                              <p className="text-[11px] text-[#64748b] dark:text-[#94a3b8]">{u.email}</p>
                            </td>
                            <td className="py-3.5 px-4">
                              {isSelf ? (
                                <span className="text-[10px] font-black uppercase px-2.5 py-1 rounded-full bg-[#009fe3] text-white">
                                  super_admin
                                </span>
                              ) : (
                                <select
                                  value={u.role}
                                  disabled={isRowBusy}
                                  onChange={(e) =>
                                    handleChangeUserRole(u, e.target.value as AdminRole)
                                  }
                                  className="h-8 px-2.5 rounded-lg bg-white dark:bg-[#161e2c] border border-[#e2e8f0] dark:border-[#1e293b] text-xs font-semibold text-[#0f172a] dark:text-white focus:outline-none focus:border-[#009fe3]"
                                >
                                  <option value="gerencia">gerencia</option>
                                  <option value="recepcion">recepcion</option>
                                  <option value="admin">admin</option>
                                  <option value="super_admin">super_admin</option>
                                </select>
                              )}
                            </td>
                            <td className="py-3.5 px-4">
                              {u.role === "super_admin" ? (
                                <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#009fe3]">
                                  <ShieldCheck className="w-3.5 h-3.5" />
                                  <span>Acceso total (todas las vistas + carga CSV + equipo)</span>
                                </span>
                              ) : (
                                <div className="flex flex-wrap items-center gap-1.5">
                                  {ALL_ADMIN_VIEWS.map((viewKey) => {
                                    const enabled = userPerms.includes(viewKey);
                                    return (
                                      <button
                                        key={viewKey}
                                        type="button"
                                        disabled={isRowBusy}
                                        onClick={() => handleToggleUserView(u, viewKey)}
                                        title={ADMIN_VIEW_META[viewKey].description}
                                        className={`inline-flex items-center gap-1 h-7 px-2.5 rounded-lg text-[11px] font-semibold border transition-colors cursor-pointer disabled:opacity-50 ${
                                          enabled
                                            ? "bg-emerald-600 text-white border-emerald-600 hover:bg-emerald-700"
                                            : "bg-slate-50 dark:bg-[#161e2c] text-slate-500 dark:text-slate-400 border-slate-200 dark:border-slate-700 hover:border-[#009fe3]"
                                        }`}
                                      >
                                        {enabled && <Check className="w-3 h-3" />}
                                        <span>{ADMIN_VIEW_META[viewKey].shortLabel}</span>
                                      </button>
                                    );
                                  })}
                                  {isRowBusy && (
                                    <Loader2 className="w-3.5 h-3.5 animate-spin text-[#009fe3] ml-1" />
                                  )}
                                </div>
                              )}
                            </td>
                            <td className="py-3.5 px-4 text-[#64748b] dark:text-[#94a3b8] whitespace-nowrap">
                              {u.lastSignInAt
                                ? new Date(u.lastSignInAt).toLocaleString("es-CL", {
                                    timeZone: "America/Santiago",
                                  })
                                : "Sin ingresos aún"}
                            </td>
                            <td className="py-3.5 px-4 text-right">
                              {isSelf ? (
                                <span className="text-[11px] font-semibold text-slate-400">
                                  Tu cuenta
                                </span>
                              ) : (
                                <button
                                  onClick={() => handleDeleteTeamUser(u.id, u.email)}
                                  className="p-1.5 rounded-lg text-slate-400 hover:text-red-500 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                                  title="Revocar acceso"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
              </>
            )}
          </div>
        )}

        {/* Fallback notice if an account currently has 0 views enabled */}
        {!isSuperAdmin && allowedViews.length === 0 && (
          <div className="max-w-md mx-auto my-12 rounded-2xl bg-[var(--surface)] border border-[var(--line)] p-8 text-center space-y-2">
            <ShieldCheck className="w-8 h-8 text-[#009fe3] mx-auto" />
            <h2 className="text-base font-semibold text-[var(--text)]">Sin vistas asignadas</h2>
            <p className="text-xs text-[var(--text-2)]">
              Tu cuenta aún no tiene módulos habilitados. Solicita a Informática activar tus permisos desde el panel de Equipo.
            </p>
          </div>
        )}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* ==================== MOBILE PWA BOTTOM TAB BAR ==================== */}
      {(isSuperAdmin || allowedViews.length > 1 || (canViewAppointments && isRecepcion)) && (
        <>
          <AnimatePresence>
            {mobileMoreOpen && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setMobileMoreOpen(false)}
                className="lg:hidden fixed inset-0 z-40 bg-black/40 backdrop-blur-xs flex items-end justify-center p-3 pb-20"
              >
                <motion.div
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 12 }}
                  transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
                  onClick={(e) => e.stopPropagation()}
                  className="w-full max-w-md rounded-2xl bg-white dark:bg-[#101620] border border-[#e2e8f0] dark:border-[#1e293b] p-3 shadow-2xl space-y-1.5"
                >
                  <div className="px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-[#64748b] dark:text-[#94a3b8]">
                    Más módulos
                  </div>
                  {canViewShowcase && (
                    <button
                      type="button"
                      onClick={() => {
                        setActiveTab("showcase");
                        setMobileMoreOpen(false);
                      }}
                      className={`w-full min-h-[44px] flex items-center justify-between px-3 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                        activeTab === "showcase"
                          ? "bg-[#009fe3]/10 text-[#009fe3]"
                          : "text-[#0f172a] dark:text-[#f8fafc] hover:bg-slate-100 dark:hover:bg-[#161e2c]"
                      }`}
                    >
                      <span className="flex items-center gap-2.5">
                        <ImageIcon className="w-4 h-4" />
                        <span>Fotos del taller</span>
                      </span>
                      <span className="font-mono text-[11px] opacity-75">{works.length}</span>
                    </button>
                  )}
                  {isSuperAdmin && (
                    <button
                      type="button"
                      onClick={() => {
                        setActiveTab("team");
                        setMobileMoreOpen(false);
                      }}
                      className={`w-full min-h-[44px] flex items-center justify-between px-3 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                        activeTab === "team"
                          ? "bg-[#009fe3]/10 text-[#009fe3]"
                          : "text-[#0f172a] dark:text-[#f8fafc] hover:bg-slate-100 dark:hover:bg-[#161e2c]"
                      }`}
                    >
                      <span className="flex items-center gap-2.5">
                        <Users className="w-4 h-4" />
                        <span>Equipo y permisos</span>
                      </span>
                      <span className="font-mono text-[11px] opacity-75">{teamUsers.length}</span>
                    </button>
                  )}
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>

          <nav
            aria-label="Navegación móvil"
            className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-white/95 dark:bg-[#0f1622]/95 backdrop-blur-md border-t border-[#e2e8f0] dark:border-[#1e293b] px-2 pt-1.5 pb-[max(0.5rem,env(safe-area-inset-bottom))] print:hidden"
          >
            <div className="max-w-md mx-auto flex items-center justify-around gap-1">
              {canViewAppointments && (
                <button
                  type="button"
                  onClick={() => {
                    setActiveTab("appointments");
                    setMobileMoreOpen(false);
                  }}
                  className={`relative min-h-[44px] flex flex-col items-center justify-center gap-0.5 px-3 py-1 rounded-xl text-[10.5px] font-semibold transition-colors cursor-pointer ${
                    activeTab === "appointments"
                      ? "text-[#009fe3]"
                      : "text-[#64748b] dark:text-[#94a3b8]"
                  }`}
                >
                  {activeTab === "appointments" && (
                    <motion.span
                      layoutId="adminMobileTabIndicator"
                      className="absolute top-0 inset-x-2 h-[2px] bg-[#009fe3] rounded-full"
                    />
                  )}
                  <CalendarDays className="w-5 h-5" />
                  <span>Agenda</span>
                </button>
              )}

              {canViewAppointments && isRecepcion && allowedViews.length === 1 && (
                <button
                  type="button"
                  onClick={() => {
                    setActiveTab("appointments");
                    setCreateBookingSignal((n) => n + 1);
                  }}
                  className="flex items-center gap-1.5 px-4 h-11 rounded-xl text-xs font-semibold text-white bg-[#009fe3] shadow-sm cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>Nueva cita</span>
                </button>
              )}

              {canViewReports && (
                <button
                  type="button"
                  onClick={() => {
                    setActiveTab("reports");
                    setMobileMoreOpen(false);
                  }}
                  className={`relative min-h-[44px] flex flex-col items-center justify-center gap-0.5 px-3 py-1 rounded-xl text-[10.5px] font-semibold transition-colors cursor-pointer ${
                    activeTab === "reports"
                      ? "text-[#009fe3]"
                      : "text-[#64748b] dark:text-[#94a3b8]"
                  }`}
                >
                  {activeTab === "reports" && (
                    <motion.span
                      layoutId="adminMobileTabIndicator"
                      className="absolute top-0 inset-x-2 h-[2px] bg-[#009fe3] rounded-full"
                    />
                  )}
                  <TrendingUp className="w-5 h-5" />
                  <span>Reportes</span>
                </button>
              )}

              {canViewServices && (
                <button
                  type="button"
                  onClick={() => {
                    setActiveTab("services");
                    setMobileMoreOpen(false);
                  }}
                  className={`relative min-h-[44px] flex flex-col items-center justify-center gap-0.5 px-3 py-1 rounded-xl text-[10.5px] font-semibold transition-colors cursor-pointer ${
                    activeTab === "services"
                      ? "text-[#009fe3]"
                      : "text-[#64748b] dark:text-[#94a3b8]"
                  }`}
                >
                  {activeTab === "services" && (
                    <motion.span
                      layoutId="adminMobileTabIndicator"
                      className="absolute top-0 inset-x-2 h-[2px] bg-[#009fe3] rounded-full"
                    />
                  )}
                  <Wrench className="w-5 h-5" />
                  <span>Servicios</span>
                </button>
              )}

              {canViewDamage && (
                <button
                  type="button"
                  onClick={() => {
                    setActiveTab("damage");
                    setMobileMoreOpen(false);
                  }}
                  className={`relative min-h-[44px] flex flex-col items-center justify-center gap-0.5 px-3 py-1 rounded-xl text-[10.5px] font-semibold transition-colors cursor-pointer ${
                    activeTab === "damage"
                      ? "text-[#009fe3]"
                      : "text-[#64748b] dark:text-[#94a3b8]"
                  }`}
                >
                  {activeTab === "damage" && (
                    <motion.span
                      layoutId="adminMobileTabIndicator"
                      className="absolute top-0 inset-x-2 h-[2px] bg-[#009fe3] rounded-full"
                    />
                  )}
                  <ClipboardCheck className="w-5 h-5" />
                  <span>Daños</span>
                </button>
              )}

              {isSuperAdmin ? (
                <button
                  type="button"
                  onClick={() => setMobileMoreOpen((v) => !v)}
                  className={`relative min-h-[44px] flex flex-col items-center justify-center gap-0.5 px-3 py-1 rounded-xl text-[10.5px] font-semibold transition-colors cursor-pointer ${
                    mobileMoreOpen || activeTab === "showcase" || activeTab === "team"
                      ? "text-[#009fe3]"
                      : "text-[#64748b] dark:text-[#94a3b8]"
                  }`}
                >
                  {(activeTab === "showcase" || activeTab === "team") && (
                    <motion.span
                      layoutId="adminMobileTabIndicator"
                      className="absolute top-0 inset-x-2 h-[2px] bg-[#009fe3] rounded-full"
                    />
                  )}
                  <MoreHorizontal className="w-5 h-5" />
                  <span>Más</span>
                </button>
              ) : (
                canViewShowcase && (
                  <button
                    type="button"
                    onClick={() => setActiveTab("showcase")}
                    className={`relative min-h-[44px] flex flex-col items-center justify-center gap-0.5 px-3 py-1 rounded-xl text-[10.5px] font-semibold transition-colors cursor-pointer ${
                      activeTab === "showcase"
                        ? "text-[#009fe3]"
                        : "text-[#64748b] dark:text-[#94a3b8]"
                    }`}
                  >
                    {activeTab === "showcase" && (
                      <motion.span
                        layoutId="adminMobileTabIndicator"
                        className="absolute top-0 inset-x-2 h-[2px] bg-[#009fe3] rounded-full"
                      />
                    )}
                    <ImageIcon className="w-5 h-5" />
                    <span>Fotos</span>
                  </button>
                )
              )}
            </div>
          </nav>
        </>
      )}
    </div>
  );
}
