"use client";

import Link from "next/link";
import { Phone, Mail, MapPin } from "lucide-react";

export function Footer() {
  return (
    <footer className="mt-32 pt-16 pb-10 border-t border-[#2a2a2e] bg-[#0b0b0c]">
      <div className="max-w-[1320px] mx-auto px-4 sm:px-8">
        {/* Upper Grid (Brand + Nav + Contact Icons) */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 items-start pb-16">
          {/* Logo & Lema (5 cols) */}
          <div className="md:col-span-5 space-y-3">
            <span className="text-2xl font-black tracking-tight text-white flex items-center">
              QUALITY<span className="text-[#e31b23] ml-1">MAULE</span>
            </span>
            <p className="text-sm text-[#8c8c93] max-w-sm leading-relaxed">
              Chapa, pintura al horno, pulido y restauración de llantas. Taller integral en Talca.
            </p>
          </div>

          {/* Nav Links (4 cols) */}
          <div className="md:col-span-4 flex items-center gap-7 text-sm font-semibold tracking-wider uppercase text-[#8c8c93]">
            <a href="#services" className="hover:text-white transition-colors">
              Servicios
            </a>
            <a href="#cases" className="hover:text-white transition-colors">
              Trabajos
            </a>
            <a href="#booking" className="hover:text-white transition-colors">
              Cita
            </a>
            <a href="#visit" className="hover:text-white transition-colors">
              Visítanos
            </a>
          </div>

          {/* Contact Icons (3 cols) */}
          <div className="md:col-span-3 flex items-center justify-start md:justify-end gap-3">
            <a
              href="tel:+56958400000"
              title="Llámanos"
              className="w-11 h-11 rounded-full border border-[#3a3a40] flex items-center justify-center text-[#f4f4f5] hover:border-white transition-colors"
            >
              <Phone className="w-4 h-4" />
            </a>
            <a
              href="mailto:contacto@qmspa.cl"
              title="Escríbenos"
              className="w-11 h-11 rounded-full border border-[#3a3a40] flex items-center justify-center text-[#f4f4f5] hover:border-white transition-colors"
            >
              <Mail className="w-4 h-4" />
            </a>
            <a
              href="https://maps.google.com/?q=9+Norte+1020+Talca"
              target="_blank"
              rel="noopener noreferrer"
              title="Cómo llegar"
              className="w-11 h-11 rounded-full border border-[#3a3a40] flex items-center justify-center text-[#f4f4f5] hover:border-white transition-colors"
            >
              <MapPin className="w-4 h-4" />
            </a>
          </div>
        </div>

        {/* Wordmark Gigante Outline (Estilo AutoRevive) */}
        <div className="py-6 text-center overflow-hidden border-y border-[#1c1c1f]">
          <span className="bigword block">QUALITY MAULE</span>
        </div>

        {/* Bottom Legal Row */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#8c8c93]">
          <div className="flex items-center gap-6">
            <Link href="/admin" className="hover:text-white transition-colors font-semibold text-[#f4f4f5]">
              Panel de Administración
            </Link>
            <span className="hover:text-white cursor-pointer">Privacidad</span>
            <span className="hover:text-white cursor-pointer">Condiciones</span>
          </div>

          <p>© 2026 Quality Maule SpA. Todos los derechos reservados.</p>

          <p className="text-[11px] text-[#5e5e66]">
            Desarrollado para Quality Maule SpA · Talca
          </p>
        </div>
      </div>
    </footer>
  );
}
