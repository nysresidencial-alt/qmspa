"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Wrench, Calendar, Phone, Menu, X, Shield, Clock } from "lucide-react";

export function Navbar() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        isScrolled
          ? "bg-[#090b0e]/85 backdrop-blur-md border-b border-white/10 shadow-lg shadow-black/40 py-3"
          : "bg-transparent py-5"
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between">
          {/* Logo Brand */}
          <Link href="/" className="flex items-center gap-3 group">
            <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-blue-600 via-blue-700 to-amber-500 p-[1px] shadow-lg shadow-blue-500/20 group-hover:shadow-blue-500/40 transition-shadow">
              <div className="h-full w-full bg-[#090b0e] rounded-[11px] flex items-center justify-center">
                <Wrench className="h-5 w-5 text-blue-400 group-hover:rotate-12 transition-transform duration-300" />
              </div>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xl font-black tracking-tight text-white">
                  QUALITY <span className="text-blue-500">MAULE</span>
                </span>
                <span className="text-[10px] uppercase font-bold tracking-widest px-1.5 py-0.5 rounded bg-blue-500/10 text-blue-400 border border-blue-500/20">
                  QM
                </span>
              </div>
              <p className="text-[10px] text-zinc-400 tracking-wider uppercase font-medium">
                Taller Automotriz · Talca
              </p>
            </div>
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-zinc-300">
            <a href="#servicios" className="hover:text-blue-400 transition-colors">
              Lo Que Hacemos
            </a>
            <a href="#reparaciones" className="hover:text-blue-400 transition-colors">
              Reparaciones Recientes
            </a>
            <a href="#reservas" className="hover:text-blue-400 transition-colors">
              Agenda en Vivo
            </a>
            <a href="#ubicacion" className="hover:text-blue-400 transition-colors">
              Ubicación 9 Norte
            </a>
          </nav>

          {/* Action CTAs */}
          <div className="hidden lg:flex items-center gap-3">
            <a
              href="https://wa.me/56900000000?text=Hola%20Quality%20Maule,%20quisiera%20cotizar%20un%20servicio%20para%20mi%20vehículo"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold text-zinc-300 bg-white/5 hover:bg-white/10 border border-white/10 transition-colors"
            >
              <Phone className="h-3.5 w-3.5 text-emerald-400" />
              <span>WhatsApp Taller</span>
            </a>
            <a
              href="#reservas"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold text-white bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-500 hover:to-blue-600 shadow-md shadow-blue-600/30 hover:shadow-blue-600/50 transition-all scale-100 hover:scale-[1.02] active:scale-[0.98]"
            >
              <Calendar className="h-3.5 w-3.5" />
              <span>Agendar Hora</span>
            </a>
          </div>

          {/* Mobile menu trigger */}
          <button
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="md:hidden p-2 rounded-lg text-zinc-400 hover:text-white bg-white/5 border border-white/10"
            aria-label="Abrir menú"
          >
            {isMobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {isMobileMenuOpen && (
        <div className="md:hidden bg-[#0d1117] border-b border-white/10 px-4 pt-3 pb-6 mt-3 space-y-3">
          <nav className="flex flex-col space-y-3 text-sm font-medium text-zinc-300">
            <a
              href="#servicios"
              onClick={() => setIsMobileMenuOpen(false)}
              className="px-3 py-2 rounded-md hover:bg-white/5"
            >
              Lo Que Hacemos
            </a>
            <a
              href="#reparaciones"
              onClick={() => setIsMobileMenuOpen(false)}
              className="px-3 py-2 rounded-md hover:bg-white/5"
            >
              Reparaciones Recientes (Antes / Después)
            </a>
            <a
              href="#reservas"
              onClick={() => setIsMobileMenuOpen(false)}
              className="px-3 py-2 rounded-md hover:bg-white/5"
            >
              Agendamiento en Línea
            </a>
            <a
              href="#ubicacion"
              onClick={() => setIsMobileMenuOpen(false)}
              className="px-3 py-2 rounded-md hover:bg-white/5"
            >
              Ubicación y Horarios
            </a>
          </nav>
          <div className="pt-3 flex flex-col gap-2">
            <a
              href="#reservas"
              onClick={() => setIsMobileMenuOpen(false)}
              className="w-full text-center py-2.5 rounded-lg text-sm font-bold text-white bg-blue-600"
            >
              Agendar Hora en Taller
            </a>
          </div>
        </div>
      )}
    </header>
  );
}
