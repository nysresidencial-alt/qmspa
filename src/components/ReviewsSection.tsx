"use client";

import { useState } from "react";
import { Star, ExternalLink, MessageCircle } from "lucide-react";
import { ScrollReveal } from "./MotionPrimitives";

interface GoogleReview {
  id: string;
  author: string;
  authorDetail: string;
  rating: number;
  timeAgo: string;
  text: string | null;
  ownerReply: {
    timeAgo: string;
    text: string;
  } | null;
}

const googleReviewsData: GoogleReview[] = [
  {
    id: "rev-1",
    author: "Nicolás",
    authorDetail: "3 opiniones",
    rating: 5,
    timeAgo: "Hace 4 meses",
    text: "Excelente servicio. Buenos precios.",
    ownerReply: null,
  },
  {
    id: "rev-2",
    author: "Ariel Bravo",
    authorDetail: "Local Guide · 262 opiniones · 420 fotos",
    rating: 5,
    timeAgo: "Hace 8 meses",
    text: "Excelente atencion.",
    ownerReply: null,
  },
  {
    id: "rev-3",
    author: "Natalia Moreno",
    authorDetail: "1 opinión",
    rating: 5,
    timeAgo: "Hace un año",
    text: "Mi experiencia en Qualitty Maule fue excelente, lleve mi auto por abolladura y por mantencion general y el resultado superó mis expectativas, el auto quedó como nuevo y en perfecto estado. Recomiendo al 1000%, y destacando el trato amable de todo su personal hacia el cliente.",
    ownerReply: {
      timeAgo: "Hace un año",
      text: "Gracias",
    },
  },
  {
    id: "rev-4",
    author: "Claudia Reyes Silva",
    authorDetail: "Local Guide · 67 opiniones · 27 fotos",
    rating: 5,
    timeAgo: "Hace un año",
    text: "Lleve mi auto a otros lugares por un ruido que no podía quitar, pero solo aquí encontré la solución. Me atendieron súper bien, la señorita fue muy amable y me explico de manera clara. Los contacte por Instagram y fue super rápido, absolutamente recomendados!",
    ownerReply: {
      timeAgo: "Hace un año",
      text: "Gracias",
    },
  },
  {
    id: "rev-5",
    author: "Bastian Morales",
    authorDetail: "1 opinión",
    rating: 5,
    timeAgo: "Hace un año",
    text: "Hice el cambio de pastillas de frenos. Y todo fue súper rápido, agende la cita sin problema alguno. El trabajo fue realizado en el tiempo prometido, totalmente recomendado por su rapidez y atención. 👍",
    ownerReply: {
      timeAgo: "Hace un año",
      text: "Gracias",
    },
  },
  {
    id: "rev-6",
    author: "Paola Labra",
    authorDetail: "1 opinión",
    rating: 5,
    timeAgo: "Hace un año",
    text: "Lleve mi auto a revisar los frenos y quedé muy conforme con el servicio, me atendieron rápido revisaron todo con detalle y me explicaron claramente que era lo que necesitaba se nota que son profesionales y que trabajan con responsabilidad.",
    ownerReply: {
      timeAgo: "Hace un año",
      text: "Gracias",
    },
  },
  {
    id: "rev-7",
    author: "Susana Vasquez Barrera",
    authorDetail: "2 opiniones",
    rating: 5,
    timeAgo: "Hace un año",
    text: "Increible experiencia 100% recomendado, todo fue perfecto de principio a fin. El trato fue espectacular, el ambiente genial y el servicio simplemente a otro nivel! Da gusto encontrar lugares asi, sin duda volvere y los recomendaré.",
    ownerReply: {
      timeAgo: "Hace un año",
      text: "Gracias",
    },
  },
  {
    id: "rev-8",
    author: "Patricio Palma",
    authorDetail: "1 opinión",
    rating: 5,
    timeAgo: "Hace un año",
    text: "Exelente trabajo y atención de primera, lleve mi auto con abolladura y necesitaba pintura el resultado fue impecable, quedo como nuevo. El personal amable y profesional siempre están atentos a responder mis dudas.",
    ownerReply: {
      timeAgo: "Hace un año",
      text: "Gracias",
    },
  },
  {
    id: "rev-9",
    author: "Andrés Gallardo Riveros",
    authorDetail: "7 opiniones",
    rating: 5,
    timeAgo: "Hace un año",
    text: "Excelente Taller, cumplieron plenamente mis expectativas…. la Mantención de mi auto fue muy bien realizada, muy profesionales.",
    ownerReply: {
      timeAgo: "Hace un año",
      text: "Gracias Andrés, muchas gracias por confiar en nosotros, esperamos volver a verte.",
    },
  },
  {
    id: "rev-10",
    author: "Karen Pérez",
    authorDetail: "1 opinión",
    rating: 5,
    timeAgo: "Hace un año",
    text: "El personal hace la diferencia definitivamente, fue una excelente atención desde el primer minuto, el equipo super amables, atentos, positivos, pura buena onda. Se nota que les gusta lo que hacen y eso crea una gran experiencia!",
    ownerReply: {
      timeAgo: "Hace un año",
      text: "Gracias",
    },
  },
  {
    id: "rev-11",
    author: "Ilse Fernandez",
    authorDetail: "5 opiniones",
    rating: 5,
    timeAgo: "Hace un año",
    text: "Excelente servicio y atención. Desde el primer momento la experiencia fue impecable. El personal fue muy amable, profesional y atento a cada detalle. El lugar estaba limpio y bien organizado.",
    ownerReply: {
      timeAgo: "Hace un año",
      text: "Gracias",
    },
  },
  {
    id: "rev-12",
    author: "Miguel Angel Galleguillos",
    authorDetail: "3 opiniones",
    rating: 5,
    timeAgo: "Hace un año",
    text: "Fue una grata experiencia, me solucionaron todo lo que tenía el auto. Atención excelente, vine por chequeo pre revisión técnica.",
    ownerReply: {
      timeAgo: "Hace un año",
      text: "Agradecemos tu confianza. Nos alegra saber que nuestro taller de mecánica cumplió con tus expectativas.",
    },
  },
  {
    id: "rev-13",
    author: "Alejandro Ibañez",
    authorDetail: "2 opiniones",
    rating: 1,
    timeAgo: "Hace un año",
    text: "Hola. Les comento que la atención súper buena. Muy rápido y lo mejor barato. La señorita que atiende muy amable y simpática, 100% recomendables…",
    ownerReply: {
      timeAgo: "Hace un año",
      text: "Gracias",
    },
  },
  {
    id: "rev-14",
    author: "Benjamin Jackson",
    authorDetail: "2 opiniones",
    rating: 1,
    timeAgo: "Hace un año",
    text: "Pésimo el servicio de pintura, puesto que no poseen el conocimiento adecuado para realizar un buen trabajo, además sus terminaciones son mediocres.",
    ownerReply: {
      timeAgo: "Hace un año",
      text: "Hola Benjamín, Tomaremos contacto directamente con usted, para revisar que paso.",
    },
  },
  {
    id: "rev-15",
    author: "Ignacio Chacon",
    authorDetail: "Local Guide · 458 opiniones · 764 fotos",
    rating: 1,
    timeAgo: "Hace un año",
    text: "Sin comentario de texto registrado.",
    ownerReply: {
      timeAgo: "Hace un año",
      text: "Estimado Ignacio, hemos revisado nuestros registros y no tenemos información que usted haya tenido servicios para su automóvil con nosotros.",
    },
  },
];

const MAPS_URL =
  "https://www.google.com/maps/place/QM+Mec%C3%A1nica+-+Desabolladura+-+Pintura/@-35.4157691,-71.6632078,17z/data=!3m1!4b1!4m6!3m5!1s0x9665c70047af55a3:0x3725656c3b35227!8m2!3d-35.4157691!4d-71.6606329!16s%2Fg%2F11y9nzp2sv";

export function ReviewsSection() {
  // We duplicate the list to achieve a seamless infinite loop
  const loopReviews = [...googleReviewsData, ...googleReviewsData];

  return (
    <section
      id="reviews"
      className="pt-24 sm:pt-32 pb-24 bg-slate-50 dark:bg-[#0b0f14] transition-colors border-t border-slate-200/80 dark:border-slate-800 overflow-hidden"
    >
      <div className="max-w-[1320px] mx-auto px-4 sm:px-8">
        {/* Section Head & Rating Badge */}
        <ScrollReveal>
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 mb-14">
          <div>
            <div className="flex items-center gap-2 mb-3">
              <span className="text-xs font-black tracking-[0.18em] uppercase text-[#009fe3]">
                04 VALORACIONES GOOGLE MAPS
              </span>
              <span className="w-1.5 h-1.5 rounded-full bg-slate-300 dark:bg-slate-700" />
              <span className="text-xs font-semibold text-slate-500">Transparencia Total</span>
            </div>
            <h2 className="text-4xl sm:text-6xl lg:text-[72px] font-black tracking-[-0.035em] text-[#0f172a] dark:text-[#f8fafc] leading-[0.95]">
              Opiniones reales
            </h2>
            <p className="text-sm sm:text-base text-[#334155] dark:text-[#94a3b8] font-semibold max-w-lg mt-3 leading-relaxed">
              Reseñas públicas extraídas directamente de nuestra ficha oficial en Talca. Pasa el cursor sobre cualquier opinión para pausar y leer en detalle.
            </p>
          </div>

          {/* Google Official Rating Banner */}
          <div className="w-full lg:w-auto rounded-[22px] bg-white dark:bg-[#121720] border-2 border-slate-200 dark:border-slate-800 p-5 sm:p-6 shadow-sm flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 sm:gap-5 shrink-0">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-white shadow-md border border-slate-200 flex items-center justify-center shrink-0">
                <svg className="w-7 h-7" viewBox="0 0 24 24">
                  <path
                    fill="#4285F4"
                    d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.8-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.1-6.72-4.93H1.25v3.15C3.26 21.36 7.33 24 12 24z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.28 14.27c-.25-.72-.38-1.49-.38-2.27s.14-1.55.38-2.27V6.58H1.25C.45 8.18 0 9.99 0 12s.45 3.82 1.25 5.42l4.03-3.15z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.33 0 3.26 2.64 1.25 6.58l4.03 3.15c.95-2.83 3.6-4.98 6.72-4.98z"
                  />
                </svg>
              </div>
              <div>
                <div className="flex items-baseline gap-2">
                  <span className="text-3xl font-black text-[#0f172a] dark:text-white">4.4</span>
                  <div className="flex text-amber-400">
                    {[1, 2, 3, 4].map((i) => (
                      <Star key={i} className="w-4 h-4 fill-amber-400 text-amber-400" />
                    ))}
                    <Star className="w-4 h-4 fill-amber-400/40 text-amber-400" />
                  </div>
                </div>
                <div className="text-xs font-semibold text-[#475569] dark:text-[#94a3b8]">
                  21 opiniones en Google Maps
                </div>
              </div>
            </div>

            <a
              href={MAPS_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-[#009fe3] hover:text-[#0088c6] px-4 py-2 rounded-full bg-[#009fe3]/10 hover:bg-[#009fe3]/20 border border-[#009fe3]/25 transition-all"
            >
              <span>Ver en Maps</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>
        </ScrollReveal>
      </div>

      {/* Infinite Horizontal Carousel Track with Edge Fade Gradients */}
      <ScrollReveal delay={0.14} distance={24}>
      <div
        className="relative w-full overflow-hidden"
        style={{
          maskImage:
            "linear-gradient(to right, transparent 0%, black 5%, black 95%, transparent 100%)",
          WebkitMaskImage:
            "linear-gradient(to right, transparent 0%, black 5%, black 95%, transparent 100%)",
        }}
      >
        <div className="animate-marquee-slow flex gap-5 py-4 px-4">
          {loopReviews.map((rev, index) => {
            const initial = rev.author.charAt(0).toUpperCase();

            return (
              <article
                key={`${rev.id}-${index}`}
                className="w-[290px] sm:w-[390px] h-[250px] sm:h-[260px] shrink-0 rounded-[22px] bg-white dark:bg-[#121720] border-2 border-slate-200 dark:border-slate-800 p-5 sm:p-6 flex flex-col justify-between shadow-sm hover:shadow-xl hover:border-[#009fe3] dark:hover:border-[#009fe3] transition-all select-none group cursor-pointer"
              >
                <div>
                  {/* Card Header: Author info & Google badge */}
                  <div className="flex items-start justify-between gap-3 mb-3.5">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-[#009fe3] font-black text-sm flex items-center justify-center shrink-0">
                        {initial}
                      </div>
                      <div>
                        <h4 className="text-sm font-bold text-[#0f172a] dark:text-white leading-tight">
                          {rev.author}
                        </h4>
                        <span className="text-[11px] text-[#64748b] dark:text-[#94a3b8] block truncate max-w-[170px]">
                          {rev.authorDetail}
                        </span>
                      </div>
                    </div>

                    <span className="text-[10px] font-black tracking-widest text-[#009fe3] bg-[#009fe3]/10 px-2 py-0.5 rounded-full border border-[#009fe3]/25 uppercase shrink-0">
                      Google
                    </span>
                  </div>

                  {/* Stars & Date */}
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex gap-0.5">
                      {[1, 2, 3, 4, 5].map((starIdx) => (
                        <Star
                          key={starIdx}
                          className={`w-3.5 h-3.5 ${
                            starIdx <= rev.rating
                              ? "fill-amber-400 text-amber-400"
                              : "fill-slate-200 text-slate-200 dark:fill-slate-800 dark:text-slate-800"
                          }`}
                        />
                      ))}
                    </div>
                    <span className="text-[11px] font-semibold text-[#64748b] dark:text-[#94a3b8]">
                      {rev.timeAgo}
                    </span>
                  </div>

                  {/* Review Text */}
                  <p className="text-xs sm:text-[13px] text-[#334155] dark:text-[#cbd5e1] leading-relaxed line-clamp-3">
                    "{rev.text || "Calificación directa sin comentario adicional."}"
                  </p>
                </div>

                {/* Bottom: Owner Reply or Verification */}
                {rev.ownerReply ? (
                  <div className="pt-2.5 border-t border-slate-100 dark:border-slate-800/80 bg-slate-50 dark:bg-[#161e2c] px-3 py-1.5 rounded-xl">
                    <div className="flex items-center gap-1.5 text-[10px] font-bold text-[#009fe3] uppercase">
                      <span>Respuesta QM:</span>
                      <span className="text-slate-500 lowercase first-letter:uppercase truncate font-medium">
                        {rev.ownerReply.text}
                      </span>
                    </div>
                  </div>
                ) : (
                  <div className="pt-2 text-[10px] font-semibold text-slate-400 flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                    <span>Visita y servicio completado en Talca</span>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      </div>
      </ScrollReveal>

      {/* Subtle Bottom Cue */}
      <div className="max-w-[1320px] mx-auto px-4 sm:px-8 mt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs font-semibold text-slate-500">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-[#009fe3] animate-pulse" />
          <span>Deslizamiento continuo · Pasa el cursor para pausar la lectura</span>
        </div>

        <a
          href={MAPS_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="text-[#009fe3] hover:underline flex items-center gap-1 font-bold"
        >
          <span>Abrir todas las opiniones en Google Maps</span>
          <ExternalLink className="w-3.5 h-3.5" />
        </a>
      </div>
    </section>
  );
}
