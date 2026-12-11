"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import { Lock, Mail, Eye, EyeOff, ArrowLeft, ShieldCheck, Loader2, AlertCircle } from "lucide-react";
import { loginAdminAction } from "@/app/actions/auth";
import { ThemeToggle } from "@/components/ThemeToggle";
import { PwaInstallControl } from "@/components/pwa/PwaInstallControl";

export function AdminLogin() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsLoading(true);

    const res = await loginAdminAction(email, password);
    if (res.success) {
      router.refresh();
    } else {
      setError(res.error || "Credenciales incorrectas.");
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#090d12] text-[#0f172a] dark:text-[#f8fafc] flex flex-col justify-between p-4 sm:p-8 transition-colors relative overflow-hidden">
      {/* Subtle tech grid & cyan glow */}
      <div className="absolute inset-0 pointer-events-none select-none">
        <div className="absolute inset-0 bg-[radial-gradient(#cbd5e1_1.1px,transparent_1.1px)] [background-size:28px_28px] opacity-40 dark:opacity-10" />
        <div className="absolute -top-24 right-0 w-[480px] h-[480px] bg-[#009fe3]/10 dark:bg-[#00a8f3]/15 rounded-full blur-[130px]" />
      </div>

      {/* Top minimal bar */}
      <div className="max-w-[1160px] mx-auto w-full flex items-center justify-between relative z-10">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-[#475569] dark:text-[#94a3b8] hover:text-[#009fe3] px-3.5 py-2 rounded-full bg-white dark:bg-[#101620] border border-slate-200 dark:border-slate-800 shadow-sm transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Volver a Quality Maule</span>
        </Link>
        <div className="flex items-center gap-2">
          <PwaInstallControl />
          <ThemeToggle />
        </div>
      </div>

      {/* Centered Login Card */}
      <motion.div
        initial={{ opacity: 0, y: 24, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        className="w-full max-w-md mx-auto my-auto py-10 relative z-10"
      >
        <div className="rounded-[26px] bg-white dark:bg-[#101620] border border-slate-200 dark:border-slate-800 p-7 sm:p-9 shadow-2xl shadow-slate-900/5 space-y-6">
          {/* Logo & Title */}
          <div className="text-center space-y-3">
            <div className="relative h-12 w-36 mx-auto">
              <Image
                src="/logo-qm.png"
                alt="Quality Maule SpA"
                fill
                sizes="144px"
                className="object-contain"
                priority
              />
            </div>

            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#009fe3]/10 border border-[#009fe3]/25 text-[#009fe3] text-[10px] font-black uppercase tracking-widest">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>QM Equipo · Colaboradores</span>
            </div>

            <div>
              <h1 className="text-2xl font-black text-[#0f172a] dark:text-white tracking-tight">
                Acceso Colaboradores
              </h1>
              <p className="text-xs text-[#64748b] dark:text-[#94a3b8] mt-1">
                Ingresa con tu cuenta de Gerencia, Recepción o Administración.
              </p>
            </div>
          </div>

          {/* Error Alert */}
          <AnimatePresence>
            {error && (
              <motion.div
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                className="flex items-center gap-2.5 px-4 py-3 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-300 text-xs font-semibold"
              >
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{error}</span>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label
                htmlFor="admin-email"
                className="block text-xs font-bold uppercase tracking-wider text-[#475569] dark:text-[#94a3b8] mb-1.5"
              >
                Correo electrónico
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="admin-email"
                  type="email"
                  required
                  autoComplete="email"
                  placeholder="correo@qmspa.cl"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full h-11 pl-10 pr-4 rounded-xl bg-slate-50 dark:bg-[#161e2c] border border-slate-300 dark:border-slate-700 text-base sm:text-sm text-[#0f172a] dark:text-white focus:outline-none focus:border-[#009fe3] transition-colors"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="admin-pass"
                className="block text-xs font-bold uppercase tracking-wider text-[#475569] dark:text-[#94a3b8] mb-1.5"
              >
                Contraseña
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="admin-pass"
                  type={showPassword ? "text" : "password"}
                  required
                  autoComplete="current-password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full h-11 pl-10 pr-11 rounded-xl bg-slate-50 dark:bg-[#161e2c] border border-slate-300 dark:border-slate-700 text-base sm:text-sm text-[#0f172a] dark:text-white focus:outline-none focus:border-[#009fe3] transition-colors"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-[#009fe3] p-1"
                  aria-label={showPassword ? "Ocultar contraseña" : "Mostrar contraseña"}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full h-12 rounded-full font-bold text-xs uppercase tracking-wider text-white bg-[#009fe3] hover:bg-[#0088c6] shadow-lg shadow-[#009fe3]/30 transition-all flex items-center justify-center gap-2 active:scale-95 disabled:opacity-60 mt-2"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Verificando...</span>
                </>
              ) : (
                <>
                  <Lock className="w-3.5 h-3.5" />
                  <span>Ingresar al Panel</span>
                </>
              )}
            </button>
          </form>
        </div>
      </motion.div>

      {/* Bottom notice */}
      <div className="text-center text-[11px] text-[#94a3b8] relative z-10">
        Quality Maule SpA · Acceso restringido al personal autorizado
      </div>
    </div>
  );
}
