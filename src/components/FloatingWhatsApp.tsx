import { MessageCircle } from "lucide-react";

export function FloatingWhatsApp() {
  return (
    <aside aria-label="Contacto de WhatsApp" className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-40">
      <a
        href="https://wa.me/56963936698?text=Hola%20Quality%20Maule,%20quisiera%20consultar%20por%20un%20servicio%20para%20mi%20vehículo"
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Hablar por WhatsApp con Quality Maule"
        className="group flex items-center gap-2.5 p-3.5 sm:px-4 sm:py-3 rounded-full bg-[#009fe3] hover:bg-[#0088c6] text-white font-bold text-xs shadow-2xl shadow-[#009fe3]/40 hover:shadow-[#009fe3]/60 transition-all hover:scale-105 active:scale-95"
      >
        <MessageCircle className="h-5 w-5 fill-white text-white" />
        <span className="hidden sm:inline font-bold tracking-wide">WhatsApp QM</span>
      </a>
    </aside>
  );
}
