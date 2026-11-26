"use client";

import { useState } from "react";
import { Star, MessageSquare, ExternalLink, ShieldCheck, ThumbsUp, Quote } from "lucide-react";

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
    text: "Excelente atencion",
    ownerReply: null,
  },
  {
    id: "rev-3",
    author: "Natalia Moreno",
    authorDetail: "1 opinión",
    rating: 5,
    timeAgo: "Hace un año",
    text: "Mi experiencia en Qualitty Maule fue excelente, lleve mi auto por abolladura y por mantencion general y el resultado superó mis expectativas, el auto quedó como nuevo y en perfecto estado., recomiendo al 1000%, y destacando el trato amable de todo su personal hacia el cliente.",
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
    text: "Lleve mi auto a otros lugares por un ruido que no podía quitar, pero solo aquí encontré la solución, me atendieron súper bien, la señorita fue muy amable y me explico de manera clara, si necesitan agendar o consultar los contacte por Instagram y fue super rápido, absolutamente recomendados!!!",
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
    text: "Hice el cambio de pastillas de frenos. Y todo fue súper rápido, agende la cita sin problema alguno. Y el trabajo fue realizado en el tiempo prometido, totalmente recomendado por su rapidez y atención. 👍",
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
    text: "Lleve mi auto a revisar los frenos y quedé muy conforme con el servicio, me atendieron rápido revisaron todo con detalle y me explicaron claramente que era lo que necesitaba se nota que son profesionales y que trabajan con responsabilidad, muy buena atención y excelente disposición totalmente recomendado 👍",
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
    text: "Increible experiencia 100% recomendado, todo fue perfecto de principio a fin. El trato fue espectacular, el ambiente genial. Y el servicio simplemente a otro nivel ! Da gusto encontrar lugares asi, sin duda volvere y los recomendaré. Gracias por todo.",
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
    text: "Exelente trabajo y atención de primera, lleve mi auto con abolladura y necesitaba pintura el resultado fue impecable, quedo como nuevo. El personal amable y profesional siempre están atentos a responder mis dudas, los recomiendo totalmente gracias por todo.",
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
    text: "Excelente Taller, cumplieron plenamente mis expectativas….la Mantención de mi auto fue muy bien realizada, muy profesionales.",
    ownerReply: {
      timeAgo: "Hace un año",
      text: "Gracias Andrés, vi que tu auto quedó excelente, muchas gracias por confiar en nosotros, esperamos volver a verte.",
    },
  },
  {
    id: "rev-10",
    author: "Karen Pérez",
    authorDetail: "1 opinión",
    rating: 5,
    timeAgo: "Hace un año",
    text: "El personal hace la diferencia definitivamente, fue una excelente atención desde el primer minuto, el equipo super amables, atentos, positivos, pura buena onda, se nota q les gusta lo q hacen, y eso crea una gran experiencia, gracias x el trato humano y profesional!!!!",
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
    text: "Excelente servicio y atencion. Desde el primer momento la experiencia fue inpecable. El personal fue muy amable, profesional atentoa cada detalle. El lugar estaba limpio bien organizado y se notaba el compromiso y la calidad sin duda recomendaria y volvere pronto, gracias por todo !",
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
    text: "Fue una grata experiencia me salió todo lo que tenía el auto atención escelente. Vine por chequeo pre revisión técnica.",
    ownerReply: {
      timeAgo: "Hace un año",
      text: "Agradecemos tu confianza. Nos alegra saber que nuestro taller de mecánica especializada cumplió con tus expectativas. ¡Gracias por elegirnos!",
    },
  },
  {
    id: "rev-13",
    author: "Gerardo Manuel Soto Betancort",
    authorDetail: "1 opinión",
    rating: 5,
    timeAgo: "Hace un año",
    text: "Excelente servicio, rapidez y eficacia, me voy muy contento.",
    ownerReply: {
      timeAgo: "Hace un año",
      text: "Gracias",
    },
  },
  {
    id: "rev-14",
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
    id: "rev-15",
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
    id: "rev-16",
    author: "Ignacio Chacon",
    authorDetail: "Local Guide · 458 opiniones · 764 fotos",
    rating: 1,
    timeAgo: "Hace un año",
    text: "Sin comentario de texto.",
    ownerReply: {
      timeAgo: "Hace un año",
      text: "Estimado Ignacio, hemos revisado nuestros registros y no tenemos información que usted haya tenido servicios para su automóvil, con nosotros.",
    },
  },
  {
    id: "rev-17",
    author: "Juan Carlos Palma Villegas",
    authorDetail: "Local Guide · 10 opiniones",
    rating: 5,
    timeAgo: "Hace un año",
    text: "Servicio puntual y confiable en Talca.",
    ownerReply: {
      timeAgo: "Hace un año",
      text: "Gracias",
    },
  },
  {
    id: "rev-18",
    author: "Mati Des",
    authorDetail: "Local Guide · 53 opiniones · 55 fotos",
    rating: 5,
    timeAgo: "Hace 11 meses",
    text: "Muy buena atención y trabajo profesional en taller.",
    ownerReply: null,
  },
];

const MAPS_URL =
  "https://www.google.com/maps/place/QM+Mec%C3%A1nica+-+Desabolladura+-+Pintura/@-35.4157691,-71.6632078,17z/data=!3m1!4b1!4m6!3m5!1s0x9665c70047af55a3:0x3725656c3b35227!8m2!3d-35.4157691!4d-71.6606329!16s%2Fg%2F11y9nzp2sv";

export function ReviewsSection() {
  const [filter, setFilter] = useState<"all" | "5star" | "critical">("all");

  const filteredReviews = googleReviewsData.filter((rev) => {
    if (filter === "5star") return rev.rating === 5;
    if (filter === "critical") return rev.rating === 1;
    return true;
  });

  return (
    <section id="reviews" className="pt-24 sm:pt-32 pb-20 bg-slate-50 dark:bg-[#0b0f14] transition-colors border-t border-slate-200/80 dark:border-slate-800">
      <div className="max-w-[1320px] mx-auto px-4 sm:px-8">
        {/* Section Head & Google Rating Banner */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 mb-12">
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
              Reseñas públicas extraídas directamente de nuestra ficha oficial de Google Maps en Talca. Mostramos todas las experiencias de nuestros clientes.
            </p>
          </div>

          {/* Google Official Rating Badge */}
          <div className="rounded-[22px] bg-white dark:bg-[#121720] border-2 border-slate-200 dark:border-slate-800 p-5 sm:p-6 shadow-sm flex flex-col sm:flex-row items-start sm:items-center gap-5 shrink-0">
            {/* Google G Logo & Score */}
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

            {/* Direct Link button */}
            <a
              href={MAPS_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-[#009fe3] hover:text-[#0088c6] px-4 py-2 rounded-full bg-[#009fe3]/10 hover:bg-[#009fe3]/20 border border-[#009fe3]/25 transition-all"
            >
              <span>Ver ficha en Maps</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>

        {/* Filters Tabs */}
        <div className="flex items-center gap-2 mb-10 overflow-x-auto pb-2">
          <button
            onClick={() => setFilter("all")}
            className={`px-4 py-2 rounded-full text-xs font-bold transition-all ${
              filter === "all"
                ? "bg-[#009fe3] text-white shadow-md shadow-[#009fe3]/25"
                : "bg-white dark:bg-[#161e2c] border border-slate-200 dark:border-slate-800 text-[#475569] dark:text-[#94a3b8] hover:text-[#0f172a]"
            }`}
          >
            Todas las opiniones ({googleReviewsData.length})
          </button>
          <button
            onClick={() => setFilter("5star")}
            className={`px-4 py-2 rounded-full text-xs font-bold transition-all flex items-center gap-1.5 ${
              filter === "5star"
                ? "bg-[#009fe3] text-white shadow-md shadow-[#009fe3]/25"
                : "bg-white dark:bg-[#161e2c] border border-slate-200 dark:border-slate-800 text-[#475569] dark:text-[#94a3b8] hover:text-[#0f172a]"
            }`}
          >
            <span>5 Estrellas (15)</span>
            <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
          </button>
          <button
            onClick={() => setFilter("critical")}
            className={`px-4 py-2 rounded-full text-xs font-bold transition-all ${
              filter === "critical"
                ? "bg-[#2d3139] text-white shadow-md"
                : "bg-white dark:bg-[#161e2c] border border-slate-200 dark:border-slate-800 text-[#475569] dark:text-[#94a3b8] hover:text-[#0f172a]"
            }`}
          >
            Críticas & Respuestas (3)
          </button>
        </div>

        {/* Grid of Reviews */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredReviews.map((rev) => {
            const initial = rev.author.charAt(0).toUpperCase();

            return (
              <article
                key={rev.id}
                className="rounded-[22px] bg-white dark:bg-[#101620] border border-slate-200 dark:border-slate-800 p-6 flex flex-col justify-between shadow-sm hover:shadow-md transition-all group"
              >
                <div>
                  {/* Reviewer Header */}
                  <div className="flex items-start justify-between gap-3 mb-4">
                    <div className="flex items-center gap-3">
                      {/* Avatar with initial */}
                      <div className="w-10 h-10 rounded-full bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-[#009fe3] font-black text-sm flex items-center justify-center shrink-0">
                        {initial}
                      </div>
                      <div>
                        <h4 className="text-sm font-bold text-[#0f172a] dark:text-white leading-tight">
                          {rev.author}
                        </h4>
                        <span className="text-[11px] text-[#64748b] dark:text-[#94a3b8] block">
                          {rev.authorDetail}
                        </span>
                      </div>
                    </div>

                    {/* Google Icon Badge */}
                    <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider shrink-0">
                      Google
                    </span>
                  </div>

                  {/* Stars & Date */}
                  <div className="flex items-center justify-between mb-3.5">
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
                  <p className="text-xs sm:text-sm text-[#334155] dark:text-[#cbd5e1] leading-relaxed mb-4">
                    {rev.text || "Calificación directa sin comentario adicional."}
                  </p>
                </div>

                {/* Owner Reply if exists */}
                {rev.ownerReply && (
                  <div className="mt-3 pt-3 border-t border-slate-100 dark:border-slate-800/80 bg-slate-50 dark:bg-[#161e2c] p-3 rounded-xl space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-[#009fe3]">
                        Respuesta de Quality Maule SpA
                      </span>
                      <span className="text-[10px] text-slate-400">{rev.ownerReply.timeAgo}</span>
                    </div>
                    <p className="text-xs text-[#475569] dark:text-[#94a3b8] italic">
                      "{rev.ownerReply.text}"
                    </p>
                  </div>
                )}
              </article>
            );
          })}
        </div>

        {/* Bottom CTA to Google Maps */}
        <div className="mt-12 text-center">
          <a
            href={MAPS_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 h-12 px-8 rounded-full text-xs font-bold text-[#0f172a] dark:text-white bg-white dark:bg-[#161e2c] hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-300 dark:border-slate-700 shadow-sm transition-all"
          >
            <span>Ver todas las reseñas y fotos en Google Maps</span>
            <ExternalLink className="w-3.5 h-3.5 text-[#009fe3]" />
          </a>
        </div>
      </div>
    </section>
  );
}
