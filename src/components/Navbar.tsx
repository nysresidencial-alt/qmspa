"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Wrench, Menu, X, ArrowUpRight, ShieldCheck } from "lucide-react";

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
    <>
      <header
        className={`fixed top-0 left-0 right-0 z-40 transition-all duration-300 ${
          isScrolled
            ? "bg-[#0b0b0c]/90 backdrop-blur-md border-b border-[#2a2a2e] py-3.5 shadow-xl shadow-black/50"
            : "bg-transparent py-5"
        }`}
      >
        <div className="max-w-[1320px] mx-auto px-4 sm:px-8">
          <div className="grid grid-cols-2 md:grid-cols-3 items-center">
            {/* Left: Brand Logo */}
            <div className="flex items-center">
              <Link href="/" className="flex items-center gap-2.5 group">
                <span className="text-xl sm:text-2xl font-black tracking-tight text-white flex items-center">
                  QUALITY<span className="text-[#e31b23] ml-1">MAULE</span>
                </span>
                <span className="text-[10px] font-bold uppercase tracking-widest px-1.5 py-0.5 rounded bg-[#1c1c1f] text-[#8c8c93] border border-[#2a2a2e]">
                  QM
                </span>
              </Link>
            </div>

            {/* Center: Desktop Nav */}
            <nav className="hidden md:flex items-center justify-center gap-9 text-[13px] font-semibold tracking-[0.16em] uppercase text-[#f4f4f5]/85">
              <a href="#services" className="hover:text-white transition-opacity hover:opacity-100">
                SERVICIOS
              </a>
              <a href="#cases" className="hover:text-white transition-opacity hover:opacity-100">
                TRABAJOS
              </a>
              <a href="#booking" className="hover:text-white transition-opacity hover:opacity-100">
                CITA
              </a>
              <a href="#visit" className="hover:text-white transition-opacity hover:opacity-100">
                VISÍTANOS
              </a>
            </nav>

            {/* Right: Actions */}
            <div className="flex items-center justify-end gap-3">
              <Link
                href="/admin"
                className="hidden sm:inline-flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wider text-[#8c8c93] hover:text-white px-2.5 py-1.5 rounded-full bg-[#151517] border border-[#2a2a2e] transition-colors"
                title="Panel de Administración para gestionar fotos y citas"
              >
                <span>Panel</span>
                <ArrowUpRight className="h-3 w-3" />
              </Link>

              <a
                href="#booking"
                className="hidden sm:inline-flex items-center justify-center h-[38px] px-5 rounded-full text-xs font-bold text-[#0b0b0c] bg-[#f4f4f5] hover:bg-white transition-all shadow-sm active:scale-95"
              >
                Reservar valoración
              </a>

              {/* Mobile menu button */}
              <button
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                className="md:hidden p-2 rounded-lg text-[#8c8c93] hover:text-white bg-[#151517] border border-[#2a2a2e]"
                aria-label="Abrir menú"
              >
                {isMobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Fullscreen Mobile Drawer */}
      {isMobileMenuOpen && (
        <div className="fixed inset-0 z-50 bg-[#0b0b0c] flex flex-col justify-between p-6 sm:p-10 md:hidden animate-in fade-in duration-200">
          <div className="flex items-center justify-between pb-6 border-b border-[#2a2a2e]">
            <span className="text-xl font-black tracking-tight text-white">
              QUALITY<span className="text-[#e31b23] ml-1">MAULE</span>
            </span>
            <button
              onClick={() => setIsMobileMenuOpen(false)}
              className="p-2 rounded-lg text-[#8c8c93] hover:text-white bg-[#151517] border border-[#2a2a2e]"
            >
              <X className="h-6 w-6" />
            </button>
          </div>

          <div className="flex flex-col space-y-7 py-8">
            <a
              href="#services"
              onClick={() => setIsMobileMenuOpen(false)}
              className="flex items-baseline gap-3 text-3xl font-extrabold text-white hover:text-[#e31b23] transition-colors"
            >
              <span className="text-xs font-bold tracking-widest text-[#e31b23]">02</span>
              <span>Servicios</span>
            </a>
            <a
              href="#cases"
              onClick={() => setIsMobileMenuOpen(false)}
              className="flex items-baseline gap-3 text-3xl font-extrabold text-white hover:text-[#e31b23] transition-colors"
            >
              <span className="text-xs font-bold tracking-widest text-[#e31b23]">03</span>
              <span>Trabajos</span>
            </a>
            <a
              href="#booking"
              onClick={() => setIsMobileMenuOpen(false)}
              className="flex items-baseline gap-3 text-3xl font-extrabold text-white hover:text-[#e31b23] transition-colors"
            >
              <span className="text-xs font-bold tracking-widest text-[#e31b23]">04</span>
              <span>Cita</span>
            </a>
            <a
              href="#visit"
              onClick={() => setIsMobileMenuOpen(false)}
              className="flex items-baseline gap-3 text-3xl font-extrabold text-white hover:text-[#e31b23] transition-colors"
            >
              <span className="text-xs font-bold tracking-widest text-[#e31b23]">05</span>
              <span>Visítanos</span>
            </a>
            <Link
              href="/admin"
              onClick={() => setIsMobileMenuOpen(false)}
              className="flex items-baseline gap-3 text-xl font-bold text-[#8c8c93] hover:text-white pt-4 border-t border-[#2a2a2e]"
            >
              <span>Panel de Administración (Fotos & Citas)</span>
              <ArrowUpRight className="h-4 w-4 text-[#e31b23]" />
            </Link>
          </div>

          <div className="space-y-4 pt-6 border-t border-[#2a2a2e]">
            <a
              href="#booking"
              onClick={() => setIsMobileMenuOpen(false)}
              className="w-full h-12 rounded-full flex items-center justify-center font-bold text-sm text-white bg-[#e31b23] hover:bg-[#c4161d] transition-all"
            >
              Reservar valoración
            </a>
            <div className="text-xs text-[#8c8c93] space-y-1 text-center">
              <p>Calle 9 Norte #1020, Talca · Lun–vie: 8:30–18:30</p>
              <p>WhatsApp: +56 9 5840 0000</p>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
