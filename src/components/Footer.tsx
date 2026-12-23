"use client";

import Link from "next/link";
import Image from "next/image";
import { Phone, Mail, MapPin } from "lucide-react";
import { ScrollReveal } from "./MotionPrimitives";

function InstagramIcon({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
    </svg>
  );
}

function FacebookIcon({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
    </svg>
  );
}

export function Footer() {
  return (
    <footer className="mt-32 pt-16 pb-12 border-t border-[#e2e8f0] dark:border-[#1e293b] bg-white dark:bg-[#090d12] transition-colors">
      <div className="max-w-[1320px] mx-auto px-4 sm:px-8">
        {/* Upper Grid (Brand + Nav + Contact Icons) */}
        <ScrollReveal>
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

          {/* Nav Links (3 cols) */}
          <div className="md:col-span-3 flex flex-col gap-3 text-sm font-bold tracking-wider uppercase text-[#475569] dark:text-[#94a3b8]">
            <a href="#services" className="hover:text-[#009fe3] transition-colors">
              Servicios
            </a>
            <a href="#cases" className="hover:text-[#009fe3] transition-colors">
              Trabajos
            </a>
            <a href="#reviews" className="hover:text-[#009fe3] transition-colors">
              Opiniones Google (4.4★)
            </a>
            <a href="#booking" className="hover:text-[#009fe3] transition-colors">
              Cita en taller
            </a>
            <a href="#visit" className="hover:text-[#009fe3] transition-colors">
              Visítanos
            </a>
          </div>

          {/* Contact Icons (4 cols) */}
          <div className="md:col-span-4 flex flex-col items-start md:items-end gap-4">
            <div className="flex items-center gap-2.5">
              <a
                href="https://wa.me/56963936698"
                target="_blank"
                rel="noopener noreferrer"
                title="WhatsApp QM: +56 9 6393 6698"
                className="w-10 h-10 rounded-full border border-slate-300 dark:border-[#334155] flex items-center justify-center text-[#2d3139] dark:text-[#f8fafc] hover:border-[#009fe3] hover:text-[#009fe3] transition-colors bg-[#f8fafc] dark:bg-[#101620]"
              >
                <Phone className="w-4 h-4" />
              </a>
              <a
                href="https://www.instagram.com/qm_mecanicadyp/"
                target="_blank"
                rel="noopener noreferrer"
                title="Instagram QM: @qm_mecanicadyp"
                aria-label="Instagram Quality Maule (@qm_mecanicadyp)"
                className="w-10 h-10 rounded-full border border-slate-300 dark:border-[#334155] flex items-center justify-center text-[#2d3139] dark:text-[#f8fafc] hover:border-[#009fe3] hover:text-[#009fe3] transition-colors bg-[#f8fafc] dark:bg-[#101620]"
              >
                <InstagramIcon className="w-4 h-4" />
              </a>
              <a
                href="https://www.facebook.com/qualitymaule.spa/"
                target="_blank"
                rel="noopener noreferrer"
                title="Facebook Quality Maule SpA"
                aria-label="Facebook Quality Maule SpA"
                className="w-10 h-10 rounded-full border border-slate-300 dark:border-[#334155] flex items-center justify-center text-[#2d3139] dark:text-[#f8fafc] hover:border-[#009fe3] hover:text-[#009fe3] transition-colors bg-[#f8fafc] dark:bg-[#101620]"
              >
                <FacebookIcon className="w-4 h-4" />
              </a>
              <a
                href="mailto:contacto@qmspa.cl"
                title="Escríbenos: contacto@qmspa.cl"
                className="w-10 h-10 rounded-full border border-slate-300 dark:border-[#334155] flex items-center justify-center text-[#2d3139] dark:text-[#f8fafc] hover:border-[#009fe3] hover:text-[#009fe3] transition-colors bg-[#f8fafc] dark:bg-[#101620]"
              >
                <Mail className="w-4 h-4" />
              </a>
              <a
                href="https://maps.google.com/?q=9+Norte+1040+Talca"
                target="_blank"
                rel="noopener noreferrer"
                title="Cómo llegar: Calle 9 Norte #1040, Talca"
                className="w-10 h-10 rounded-full border border-slate-300 dark:border-[#334155] flex items-center justify-center text-[#2d3139] dark:text-[#f8fafc] hover:border-[#009fe3] hover:text-[#009fe3] transition-colors bg-[#f8fafc] dark:bg-[#101620]"
              >
                <MapPin className="w-4 h-4" />
              </a>
            </div>

            <div className="text-xs font-semibold text-slate-500 text-left md:text-right space-y-0.5">
              <div>Calle 9 Nte. 1040, Talca</div>
              <div>Tel / WhatsApp: +56 9 6393 6698</div>
              <div>
                <a
                  href="https://www.instagram.com/qm_mecanicadyp/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-[#009fe3] transition-colors"
                >
                  Instagram: @qm_mecanicadyp
                </a>
              </div>
            </div>
          </div>
        </div>
        </ScrollReveal>

        {/* Wordmark Gigante Outline */}
        <ScrollReveal delay={0.12} scale={0.96}>
        <div className="py-8 text-center overflow-hidden border-y border-slate-200 dark:border-[#1e293b]">
          <span className="bigword block">QUALITY MAULE</span>
        </div>
        </ScrollReveal>

        {/* Bottom Legal Row */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs font-semibold text-[#475569] dark:text-[#94a3b8]">
          <div className="flex items-center gap-6">
            <Link href="/admin" className="hover:text-[#009fe3] transition-colors">
              Colaboradores
            </Link>
            <span className="hover:text-[#0f172a] dark:hover:text-white cursor-pointer">Privacidad</span>
            <span className="hover:text-[#0f172a] dark:hover:text-white cursor-pointer">Condiciones</span>
          </div>

          <p>© 2026 Quality Maule SpA (qmspa.cl). Todos los derechos reservados.</p>

          <p className="text-[11px] text-[#94a3b8]">
            Calle 9 Nte. 1040, Talca, Región del Maule
          </p>
        </div>
      </div>
    </footer>
  );
}
