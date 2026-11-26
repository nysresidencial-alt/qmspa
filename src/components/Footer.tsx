"use client";

import Link from "next/link";
import { Wrench, Phone, Mail, MapPin, Shield } from "lucide-react";

export function Footer() {
  return (
    <footer className="bg-[#05070a] border-t border-white/10 text-zinc-400 text-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-12">
          {/* Brand Col */}
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <div className="h-8 w-8 rounded-lg bg-blue-600 flex items-center justify-center text-white">
                <Wrench className="h-4 w-4" />
              </div>
              <span className="text-base font-black tracking-tight text-white">
                QUALITY <span className="text-blue-500">MAULE</span> SpA
              </span>
            </div>
            <p className="text-zinc-400 leading-relaxed text-xs">
              Taller integral de desabolladura, pintura al horno y mecánica general en Talca.
              Estándares de fábrica y atención personalizada para particulares y flotas.
            </p>
            <p className="text-[11px] text-zinc-500">RUT: 76.xxx.xxx-x · Talca, Chile</p>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-white mb-4">
              Navegación
            </h4>
            <ul className="space-y-2.5">
              <li>
                <a href="#servicios" className="hover:text-white transition-colors">
                  Lo Que Hacemos
                </a>
              </li>
              <li>
                <a href="#reparaciones" className="hover:text-white transition-colors">
                  Reparaciones Recientes (Antes / Después)
                </a>
              </li>
              <li>
                <a href="#reservas" className="hover:text-white transition-colors">
                  Agendar Cita Online
                </a>
              </li>
              <li>
                <a href="#ubicacion" className="hover:text-white transition-colors">
                  Ubicación & Horarios
                </a>
              </li>
            </ul>
          </div>

          {/* Services */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-white mb-4">
              Especialidades
            </h4>
            <ul className="space-y-2.5">
              <li>Desabolladura en Cancha de Estiraje</li>
              <li>Pintura al Horno Presurizado</li>
              <li>Mantención por Kilometraje / Pauta</li>
              <li>Corrección de Pintura & Detailing</li>
              <li>Diagnóstico Computarizado Escáner</li>
              <li>Atención a Compañías de Seguros y Flotas</li>
            </ul>
          </div>

          {/* Contact info */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-white mb-4">
              Taller Talca
            </h4>
            <ul className="space-y-2.5">
              <li className="flex items-center gap-2">
                <MapPin className="h-3.5 w-3.5 text-blue-400 shrink-0" />
                <span>9 Norte #1020, Talca, Maule</span>
              </li>
              <li className="flex items-center gap-2">
                <Phone className="h-3.5 w-3.5 text-emerald-400 shrink-0" />
                <span>+56 9 5840 0000</span>
              </li>
              <li className="flex items-center gap-2">
                <Mail className="h-3.5 w-3.5 text-blue-400 shrink-0" />
                <span>contacto@qmspa.cl</span>
              </li>
              <li className="pt-2">
                <span className="inline-block px-2.5 py-1 rounded bg-blue-500/10 text-blue-400 text-[10px] font-bold border border-blue-500/20">
                  Lunes a Viernes: 08:30 - 18:30
                </span>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-8 border-t border-white/5 flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] text-zinc-500">
          <p>© 2026 Quality Maule SpA (qmspa.cl). Todos los derechos reservados.</p>
          <p className="flex items-center gap-1">
            <span>Desarrollado con Next.js Fullstack Serverless</span>
          </p>
        </div>
      </div>
    </footer>
  );
}
