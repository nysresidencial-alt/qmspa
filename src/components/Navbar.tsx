"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { Menu, X, Lock } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { ThemeToggle } from "./ThemeToggle";

const NAV_LINKS = [
  { href: "#services", id: "services", label: "SERVICIOS" },
  { href: "#cases", id: "cases", label: "TRABAJOS" },
  { href: "#reviews", id: "reviews", label: "OPINIONES" },
  { href: "#booking", id: "booking", label: "CITA" },
  { href: "#visit", id: "visit", label: "VISÍTANOS" },
];

export function Navbar() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState<string>("");

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
      const scrollPos = window.scrollY + 140;
      let current = "";
      for (const link of NAV_LINKS) {
        const el = document.getElementById(link.id);
        if (el && el.offsetTop <= scrollPos) {
          current = link.id;
        }
      }
      setActiveSection(current);
    };
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <>
      <header
        className={`fixed top-0 left-0 right-0 z-40 transition-all duration-300 ${
          isScrolled
            ? "bg-white/95 dark:bg-[#090d12]/95 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 py-3 shadow-sm"
            : "bg-white/80 dark:bg-[#090d12]/80 backdrop-blur-sm border-b border-slate-200/50 dark:border-slate-800/50 py-3.5 sm:py-4"
        }`}
      >
        <div className="max-w-[1320px] mx-auto px-4 sm:px-8">
          <div className="grid grid-cols-2 md:grid-cols-3 items-center">
            {/* Left: Official Brand Logo */}
            <div className="flex items-center">
              <Link href="/" className="flex items-center gap-2 group">
                <div className="relative h-10 w-32 sm:h-12 sm:w-40 transition-transform group-hover:scale-105">
                  <Image
                    src="/logo-qm.png"
                    alt="Quality Maule SpA - QM Mecánica Automotriz"
                    fill
                    sizes="160px"
                    className="object-contain object-left"
                    priority
                  />
                </div>
              </Link>
            </div>

            {/* Center: Desktop Nav */}
            <nav className="hidden md:flex items-center justify-center gap-7 lg:gap-8 text-[12px] font-bold tracking-[0.12em] uppercase text-[#1e293b] dark:text-[#f1f5f9]">
              {NAV_LINKS.map((link) => {
                const isActive = activeSection === link.id;
                return (
                  <a
                    key={link.id}
                    href={link.href}
                    className={`relative py-1 transition-colors ${
                      isActive
                        ? "text-[#009fe3]"
                        : "hover:text-[#009fe3]"
                    }`}
                  >
                    {link.label}
                    {isActive && (
                      <motion.span
                        layoutId="navActiveUnderline"
                        className="absolute left-0 right-0 -bottom-0.5 h-[2px] bg-[#009fe3] rounded-full"
                        transition={{ type: "spring", stiffness: 380, damping: 30 }}
                      />
                    )}
                  </a>
                );
              })}
            </nav>

            {/* Right: Actions & Theme Toggle */}
            <div className="flex items-center justify-end gap-2 sm:gap-2.5">
              <ThemeToggle />

              <Link
                href="/admin"
                className="hidden sm:inline-flex items-center gap-1.5 h-[36px] px-3.5 rounded-lg text-[11px] font-bold uppercase tracking-wider text-[#334155] dark:text-[#94a3b8] hover:text-[#009fe3] dark:hover:text-[#38bdf8] bg-slate-100 dark:bg-[#161e2c] border border-slate-200 dark:border-[#1e293b] hover:border-[#009fe3]/50 transition-all"
                title="Acceso para colaboradores del taller QM"
              >
                <Lock className="h-3 w-3 text-[#009fe3]" />
                <span>Colaboradores</span>
              </Link>

              <a
                href="#booking"
                className="hidden sm:inline-flex items-center justify-center h-[36px] px-5 rounded-lg text-xs font-bold text-white bg-[#009fe3] hover:bg-[#0088c6] transition-all shadow-sm active:scale-[0.98] whitespace-nowrap"
              >
                Reservar hora
              </a>

              {/* Mobile menu button */}
              <button
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                className="md:hidden p-2 rounded-lg text-[#334155] dark:text-[#94a3b8] hover:text-[#009fe3] bg-slate-100 dark:bg-[#151517] border border-slate-200 dark:border-[#2a2a2e]"
                aria-label="Abrir menú"
              >
                {isMobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Fullscreen Mobile Drawer */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="fixed inset-0 z-50 bg-white dark:bg-[#090d12] flex flex-col justify-between p-5 sm:p-10 md:hidden overflow-y-auto"
          >
          <div className="flex items-center justify-between pb-5 border-b border-[#e2e8f0] dark:border-[#1e293b] shrink-0">
            <div className="relative h-10 w-32">
              <Image
                src="/logo-qm.png"
                alt="QM SpA Logo"
                fill
                sizes="128px"
                className="object-contain object-left"
              />
            </div>
            <div className="flex items-center gap-3">
              <ThemeToggle />
              <button
                onClick={() => setIsMobileMenuOpen(false)}
                className="p-2 rounded-lg text-[#475569] dark:text-[#8c8c93] hover:text-[#009fe3] bg-[#f1f5f9] dark:bg-[#161e2c] border border-[#e2e8f0] dark:border-[#1e293b]"
                aria-label="Cerrar menú"
              >
                <X className="h-6 w-6" />
              </button>
            </div>
          </div>

          <div className="flex flex-col space-y-5 py-6">
            <a
              href="#services"
              onClick={() => setIsMobileMenuOpen(false)}
              className="flex items-baseline gap-3 text-2xl sm:text-3xl font-extrabold text-[#0f172a] dark:text-white hover:text-[#009fe3] transition-colors"
            >
              <span className="text-xs font-bold tracking-widest text-[#009fe3]">02</span>
              <span>Servicios</span>
            </a>
            <a
              href="#cases"
              onClick={() => setIsMobileMenuOpen(false)}
              className="flex items-baseline gap-3 text-2xl sm:text-3xl font-extrabold text-[#0f172a] dark:text-white hover:text-[#009fe3] transition-colors"
            >
              <span className="text-xs font-bold tracking-widest text-[#009fe3]">03</span>
              <span>Trabajos</span>
            </a>
            <a
              href="#reviews"
              onClick={() => setIsMobileMenuOpen(false)}
              className="flex items-baseline gap-3 text-2xl sm:text-3xl font-extrabold text-[#0f172a] dark:text-white hover:text-[#009fe3] transition-colors"
            >
              <span className="text-xs font-bold tracking-widest text-[#009fe3]">04</span>
              <span>Opiniones Google</span>
            </a>
            <a
              href="#booking"
              onClick={() => setIsMobileMenuOpen(false)}
              className="flex items-baseline gap-3 text-2xl sm:text-3xl font-extrabold text-[#0f172a] dark:text-white hover:text-[#009fe3] transition-colors"
            >
              <span className="text-xs font-bold tracking-widest text-[#009fe3]">05</span>
              <span>Cita</span>
            </a>
            <a
              href="#visit"
              onClick={() => setIsMobileMenuOpen(false)}
              className="flex items-baseline gap-3 text-2xl sm:text-3xl font-extrabold text-[#0f172a] dark:text-white hover:text-[#009fe3] transition-colors"
            >
              <span className="text-xs font-bold tracking-widest text-[#009fe3]">06</span>
              <span>Visítanos</span>
            </a>
            <Link
              href="/admin"
              onClick={() => setIsMobileMenuOpen(false)}
              className="inline-flex items-center gap-2 text-base font-bold text-[#475569] dark:text-[#94a3b8] hover:text-[#009fe3] pt-4 border-t border-[#e2e8f0] dark:border-[#1e293b]"
            >
              <Lock className="h-4 w-4 text-[#009fe3]" />
              <span>Acceso Colaboradores</span>
            </Link>
          </div>

          <div className="space-y-4 pt-6 border-t border-[#e2e8f0] dark:border-[#1e293b]">
            <a
              href="#booking"
              onClick={() => setIsMobileMenuOpen(false)}
              className="w-full h-12 rounded-full flex items-center justify-center font-bold text-sm text-white bg-[#009fe3] hover:bg-[#0088c6] transition-all"
            >
              Reservar hora
            </a>
            <div className="text-xs text-[#64748b] dark:text-[#8c8c93] space-y-1 text-center">
              <p>Calle 9 Nte. 1040, Talca · Lun–vie: 8:30–18:15</p>
              <p>WhatsApp: +56 9 6393 6698</p>
            </div>
          </div>
        </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
