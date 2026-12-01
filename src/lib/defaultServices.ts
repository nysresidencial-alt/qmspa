export type BookingCategoryKey =
  | "MECANICA"
  | "MANTENIMIENTO"
  | "DESABOLLADURA"
  | "PINTURA";

export interface CategoryMeta {
  key: BookingCategoryKey;
  label: string;
  shortLabel: string;
  tagline: string;
  divisionGroup: "MECANICA" | "CARROCERIA";
  badgeColor: string;
}

export const BOOKING_CATEGORIES: CategoryMeta[] = [
  {
    key: "MECANICA",
    label: "Mecánica",
    shortLabel: "Mecánica",
    tagline: "Diagnóstico scanner, frenos, suspensión, embrague y reparaciones.",
    divisionGroup: "MECANICA",
    badgeColor: "#009fe3",
  },
  {
    key: "MANTENIMIENTO",
    label: "Mantenimiento",
    shortLabel: "Mantenimiento",
    tagline: "Cambio de aceite sintético, pautas por kilometraje y pre-revisión técnica.",
    divisionGroup: "MECANICA",
    badgeColor: "#0ea5e9",
  },
  {
    key: "DESABOLLADURA",
    label: "Desabolladura",
    shortLabel: "Desabolladura",
    tagline: "Abolladuras, choques, parachoques y cancha de estiraje computarizada.",
    divisionGroup: "CARROCERIA",
    badgeColor: "#2d3139",
  },
  {
    key: "PINTURA",
    label: "Pintura",
    shortLabel: "Pintura",
    tagline: "Cabina al horno presurizado 60°C, tintometría OEM y pulido cerámico.",
    divisionGroup: "CARROCERIA",
    badgeColor: "#0284c7",
  },
];

export const WEEKDAY_SLOTS = [
  "08:30",
  "09:30",
  "10:30",
  "11:30",
  "14:00",
  "15:00",
  "16:00",
  "17:00",
];

export const SATURDAY_SLOTS = ["08:30", "09:30", "10:30", "11:30", "12:00"];

export function getSlotsForDate(dateIso: string): string[] {
  const [y, m, d] = dateIso.split("-").map(Number);
  if (!y || !m || !d) return [];
  const dt = new Date(y, m - 1, d);
  const dow = dt.getDay(); // 0 = Sun, 6 = Sat
  if (dow === 0) return [];
  if (dow === 6) return SATURDAY_SLOTS;
  return WEEKDAY_SLOTS;
}

export function getDivisionGroup(category: string): "MECANICA" | "CARROCERIA" {
  if (
    category === "DESABOLLADURA" ||
    category === "PINTURA" ||
    category === "DESABOLLADURA_PINTURA" ||
    category === "DETAILING"
  ) {
    return "CARROCERIA";
  }
  return "MECANICA";
}

export function formatCLP(price: number | null | undefined): string {
  if (price === null || price === undefined || price <= 0) {
    return "Según evaluación";
  }
  return `Desde $${price.toLocaleString("es-CL")}`;
}

export interface DefaultServiceSeed {
  slug: string;
  name: string;
  category: BookingCategoryKey;
  description: string;
  durationMin: number;
  durationLabel: string;
  priceFrom: number | null;
  sortOrder: number;
}

export const DEFAULT_SERVICES_SEED: DefaultServiceSeed[] = [
  // MECÁNICA
  {
    slug: "diagnostico-scanner-obd2",
    name: "Diagnóstico Scanner Computarizado",
    category: "MECANICA",
    description:
      "Escaneo electrónico multimarca OBD-II, lectura de códigos Check Engine, inyección y sensores en tiempo real.",
    durationMin: 45,
    durationLabel: "30 - 45 min",
    priceFrom: 25000,
    sortOrder: 1,
  },
  {
    slug: "cambio-pastillas-freno",
    name: "Cambio de Pastillas de Freno",
    category: "MECANICA",
    description:
      "Sustitución de pastillas delanteras o traseras, limpieza de cálipers, inspección de discos y líquido DOT 4.",
    durationMin: 90,
    durationLabel: "1 a 1.5 hrs",
    priceFrom: 45000,
    sortOrder: 2,
  },
  {
    slug: "revision-tren-delantero-suspension",
    name: "Revisión Tren Delantero y Suspensión",
    category: "MECANICA",
    description:
      "Diagnóstico completo de amortiguadores, bandejas, rótulas, terminales de dirección y ruidos al conducir.",
    durationMin: 45,
    durationLabel: "45 min",
    priceFrom: 20000,
    sortOrder: 3,
  },
  {
    slug: "kit-distribucion-embrague",
    name: "Kit de Distribución o Embrague",
    category: "MECANICA",
    description:
      "Reemplazo técnico de correa/cadena de distribución o kit de embrague con repuestos certificados.",
    durationMin: 300,
    durationLabel: "4 a 6 hrs",
    priceFrom: 120000,
    sortOrder: 4,
  },

  // MANTENIMIENTO
  {
    slug: "cambio-aceite-sintetico",
    name: "Cambio de Aceite Sintético + Filtro",
    category: "MANTENIMIENTO",
    description:
      "Aceite sintético según especificación OEM (0W20 / 5W30 / 5W40), filtro de aceite original y chequeo de niveles.",
    durationMin: 45,
    durationLabel: "45 min",
    priceFrom: 55000,
    sortOrder: 1,
  },
  {
    slug: "mantencion-por-pauta-km",
    name: "Mantención por Pauta de Kilometraje",
    category: "MANTENIMIENTO",
    description:
      "Pauta oficial 10k, 20k, 40k o 100k km: aceite, filtros (aire, polen, aceite), inspección de 45 puntos y scanner.",
    durationMin: 150,
    durationLabel: "2 a 3 hrs",
    priceFrom: 89000,
    sortOrder: 2,
  },
  {
    slug: "chequeo-pre-revision-tecnica",
    name: "Chequeo Pre-Revisión Técnica",
    category: "MANTENIMIENTO",
    description:
      "Inspección completa de luces, frenos, gases, suspensión y seguridad para aprobar la revisión técnica a la primera.",
    durationMin: 45,
    durationLabel: "45 min",
    priceFrom: 25000,
    sortOrder: 3,
  },
  {
    slug: "afinamiento-completo-motor",
    name: "Afinamiento Completo de Motor",
    category: "MANTENIMIENTO",
    description:
      "Cambio de bujías, filtros de combustible y aire, limpieza de cuerpo de aceleración y escaneo preventivo.",
    durationMin: 120,
    durationLabel: "1.5 a 2 hrs",
    priceFrom: 75000,
    sortOrder: 4,
  },

  // DESABOLLADURA
  {
    slug: "desabolladura-leve-pdr",
    name: "Desabolladura Leve / Golpe Puntual",
    category: "DESABOLLADURA",
    description:
      "Corrección de abolladuras menores de estacionamiento o portazos conservando al máximo la línea de fábrica.",
    durationMin: 180,
    durationLabel: "2 a 4 hrs",
    priceFrom: 40000,
    sortOrder: 1,
  },
  {
    slug: "desabolladura-puerta-guardafango",
    name: "Desabolladura de Puerta o Guardafango",
    category: "DESABOLLADURA",
    description:
      "Conformación con spotter eléctrico y preparación fina de paneles afectados por impactos laterales.",
    durationMin: 480,
    durationLabel: "1 a 2 días",
    priceFrom: 85000,
    sortOrder: 2,
  },
  {
    slug: "reparacion-parachoques-termofusion",
    name: "Reparación y Termofusión de Parachoques",
    category: "DESABOLLADURA",
    description:
      "Soldadura plástica estructural, ajuste de fijaciones y recuperación de forma sin necesidad de comprar pieza nueva.",
    durationMin: 360,
    durationLabel: "1 día",
    priceFrom: 70000,
    sortOrder: 3,
  },
  {
    slug: "traccion-chasis-cancha-estiraje",
    name: "Tracción de Chasis / Choque Estructural",
    category: "DESABOLLADURA",
    description:
      "Evaluación en taller y enderezado estructural en cancha de estiraje computarizada con mediciones de fábrica.",
    durationMin: 960,
    durationLabel: "2 a 4 días",
    priceFrom: null,
    sortOrder: 4,
  },

  // PINTURA
  {
    slug: "pintura-pieza-horno-60c",
    name: "Pintura por Pieza en Horno 60°C",
    category: "PINTURA",
    description:
      "Pintura de puerta, parachoques, capó o guardafango en cabina presurizada con tintometría computarizada OEM.",
    durationMin: 480,
    durationLabel: "1 a 2 días",
    priceFrom: 110000,
    sortOrder: 1,
  },
  {
    slug: "retoque-rayones-profundos",
    name: "Reparación de Rayones Profundos",
    category: "PINTURA",
    description:
      "Igualación exacta de color mediante espectrofotómetro, difuminado y aplicación de barniz de alto brillo.",
    durationMin: 360,
    durationLabel: "1 día",
    priceFrom: 65000,
    sortOrder: 2,
  },
  {
    slug: "pulido-espejo-ceramico-9h",
    name: "Pulido Espejo 3 Pasos + Sellado Cerámico",
    category: "PINTURA",
    description:
      "Eliminación de remolinos, opacidad y microrrayas con protección hidrofóbica cerámica 9H y restauración de ópticas.",
    durationMin: 420,
    durationLabel: "1 día",
    priceFrom: 140000,
    sortOrder: 3,
  },
  {
    slug: "pintura-completa-vehiculo",
    name: "Pintura Completa de Carrocería",
    category: "PINTURA",
    description:
      "Renovación integral de color o cambio de tono completo en cabina térmica libre de partículas con garantía.",
    durationMin: 2400,
    durationLabel: "5 a 7 días",
    priceFrom: null,
    sortOrder: 4,
  },
];
