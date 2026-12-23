import { ChevronDown } from "lucide-react";

export interface FaqItem {
  question: string;
  answer: string;
}

export const FAQ_ITEMS: FaqItem[] = [
  {
    question: "¿Dónde está ubicado el taller Quality Maule SpA en Talca?",
    answer:
      "Estamos en Calle 9 Norte 1040 (entre 2 y 3 Oriente), Talca, Región del Maule. Contamos con estacionamiento privado para recepción cómoda y segura de vehículos.",
  },
  {
    question: "¿Cuál es el horario de atención de Quality Maule SpA?",
    answer:
      "Atendemos de lunes a viernes de 08:30 a 18:15 horas en jornada continua. Sábados y domingos permanecemos cerrados.",
  },
  {
    question: "¿Qué servicios automotrices realizan en el taller?",
    answer:
      "Integramos dos divisiones en la misma sede: Mecánica & Mantenimiento (mantención por pauta OEM, cambio de aceite sintético, frenos, suspensión, tren delantero, scanner OBD-II y pre-revisión técnica) y Desabolladura & Pintura al Horno 60 °C (cancha de estiraje, tintometría computarizada OEM y pulido cerámico).",
  },
  {
    question: "¿Realizan pre-revisión técnica y mantención por pauta de fabricante?",
    answer:
      "Sí. Ejecutamos inspecciones previas a la revisión técnica (frenos, luces, gases, suspensión y dirección) y mantenciones preventivas por kilometraje siguiendo la pauta OEM con repuestos y lubricantes certificados.",
  },
  {
    question: "¿Atienden flotas de empresas, camionetas y SUV en Talca?",
    answer:
      "Sí, atendemos vehículos particulares, SUV, camionetas de trabajo y flotas corporativas en Talca y la Región del Maule, con respaldo fotográfico de recepción y entrega, presupuestos claros y seguimiento técnico.",
  },
  {
    question: "¿Cómo agendar una hora o cotizar una reparación?",
    answer:
      "Puedes agendar en línea desde la sección de reservas, escribirnos por WhatsApp o llamar al +56 9 6393 6698, o enviar un correo a contacto@qmspa.cl. La evaluación técnica inicial en taller es sin compromiso.",
  },
];

export function FaqSection() {
  return (
    <section
      id="faq"
      aria-labelledby="faq-heading"
      className="pt-24 sm:pt-32 bg-white dark:bg-[#090d12] transition-colors"
    >
      <div className="max-w-[1320px] mx-auto px-4 sm:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
          <div className="lg:col-span-5">
            <span className="text-xs font-black tracking-[0.16em] uppercase text-[#009fe3] block mb-3">
              05 PREGUNTAS FRECUENTES
            </span>
            <h2
              id="faq-heading"
              className="text-4xl sm:text-5xl lg:text-[56px] font-black tracking-[-0.035em] text-[#0f172a] dark:text-[#f8fafc] leading-[0.98] mb-5"
            >
              Resuelve tus dudas
            </h2>
            <p className="text-sm sm:text-base text-[#334155] dark:text-[#94a3b8] font-semibold leading-relaxed max-w-md">
              Información clave sobre nuestros servicios de mecánica, scanner computarizado, desabolladura y pintura en cabina al horno en Talca.
            </p>
          </div>

          <div className="lg:col-span-7 space-y-3">
            {FAQ_ITEMS.map((item) => (
              <details
                key={item.question}
                className="group rounded-2xl bg-[#f8fafc] dark:bg-[#101620] border border-[#e2e8f0] dark:border-[#1e293b] open:border-[#009fe3] dark:open:border-[#009fe3] transition-colors"
              >
                <summary className="flex items-center justify-between gap-4 cursor-pointer list-none px-6 py-5 text-left font-bold text-sm sm:text-base text-[#0f172a] dark:text-[#f8fafc] select-none">
                  <span>{item.question}</span>
                  <ChevronDown className="w-4 h-4 text-[#009fe3] shrink-0 transition-transform duration-200 group-open:rotate-180" />
                </summary>
                <div className="px-6 pb-5 pt-0 text-sm text-[#475569] dark:text-[#94a3b8] leading-relaxed">
                  {item.answer}
                </div>
              </details>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
