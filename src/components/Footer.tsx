"use client";

import Link from "next/link";
import Image from "next/image";
import { Phone, Mail, MapPin } from "lucide-react";

export function Footer() {
  return (
    <footer className="mt-32 pt-16 pb-12 border-t border-[#e2e8f0] dark:border-[#1e293b] bg-white dark:bg-[#090d12] transition-colors">
      <div className="max-w-[1320px] mx-auto px-4 sm:px-8">
        {/* Upper Grid (Brand + Nav + Contact Icons) */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 items-start pb-16">
          {/* Logo & Lema (5 cols) */}
          <div className="md:col-span-5 space-y-4">
            <div className="relative h-12 w-40">
              <Image
                src="/logo-qm.png"
                alt="Quality Maule SpA - QM Mecánica Automotriz"
                fill
                className="object-contain object-left"
              />
            </div>
            <p className="text-sm text-[#475569] dark:text-[#94a3b8] max-w-sm leading-relaxed">
              Mecánica automotriz integral, desabolladura y pintura al horno presurizado. Calidad garantizada en Talca, Región del Maule.
            </p>
          </div>

          {/* Nav Links (4 cols) */}
          <div className="md:col-span-4 flex items-center gap-7 text-sm font-bold tracking-wider uppercase text-[#475569] dark:text-[#94a3b8]">
            <a href="#services" className="hover:text-[#009fe3] transition-colors">
              Servicios
            </a>
            <a href="#cases" className="hover:text-[#009fe3] transition-colors">
              Trabajos
            </a>
            <a href="#booking" className="hover:text-[#009fe3] transition-colors">
              Cita
            </a>
            <a href="#visit" className="hover:text-[#009fe3] transition-colors">
              Visítanos
            </a>
          </div>

          {/* Contact Icons (3 cols) */}
          <div className="md:col-span-3 flex items-center justify-start md:justify-end gap-3">
            <a
              href="https://wa.me/56963936698"
              target="_blank"
              rel="noopener noreferrer"
              title="WhatsApp QM"
              className="w-11 h-11 rounded-full border border-[#cbd5e1] dark:border-[#334155] flex items-center justify-center text-[#2d3139] dark:text-[#f8fafc] hover:border-[#009fe3] hover:text-[#009fe3] transition-colors bg-[#f8fafc] dark:bg-[#101620]"
            >
              <Phone className="w-4 h-4" />
            </a>
            <a
              href="mailto:contacto@qmspa.cl"
              title="Escríbenos"
              className="w-11 h-11 rounded-full border border-[#cbd5e1] dark:border-[#334155] flex items-center justify-center text-[#2d3139] dark:text-[#f8fafc] hover:border-[#009fe3] hover:text-[#009fe3] transition-colors bg-[#f8fafc] dark:bg-[#101620]"
            >
              <Mail className="w-4 h-4" />
            </a>
            <a
              href="https://maps.google.com/?q=9+Norte+1020+Talca"
              target="_blank"
              rel="noopener noreferrer"
              title="Cómo llegar"
              className="w-11 h-11 rounded-full border border-[#cbd5e1] dark:border-[#334155] flex items-center justify-center text-[#2d3139] dark:text-[#f8fafc] hover:border-[#009fe3] hover:text-[#009fe3] transition-colors bg-[#f8fafc] dark:bg-[#101620]"
            >
              <MapPin className="w-4 h-4" />
            </a>
          </div>
        </div>

        {/* Wordmark Gigante Outline */}
        <div className="py-8 text-center overflow-hidden border-y border-slate-200 dark:border-[#1e293b]">
          <span className="bigword block">QUALITY MAULE</span>
        </div>

        {/* Bottom Legal Row */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs font-semibold text-[#475569] dark:text-[#94a3b8]">
          <div className="flex items-center gap-6">
            <Link href="/admin" className="hover:text-[#009fe3] transition-colors font-bold text-[#009fe3]">
              Panel de Administración
            </Link>
            <span className="hover:text-[#0f172a] dark:hover:text-white cursor-pointer">Privacidad</span>
            <span className="hover:text-[#0f172a] dark:hover:text-white cursor-pointer">Condiciones</span>
          </div>

          <p>© 2026 Quality Maule SpA (qmspa.cl). Todos los derechos reservados.</p>

          <p className="text-[11px] text-[#94a3b8]">
            Calle 9 Nte. 1020, 1040, Talca, Región del Maule
          </p>
        </div>
      </div>
    </footer>
  );
}
