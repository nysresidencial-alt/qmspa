export type ShowcaseDivision = "mecanica" | "carroceria";

export interface ShowcaseServiceCard {
  id: string;
  division: ShowcaseDivision;
  num: string;
  title: string;
  desc: string;
  tags: string[];
  image: string;
  highlight: string;
  sortOrder: number;
}

export const DEFAULT_MECANICA_CARDS: ShowcaseServiceCard[] = [
  {
    id: "mantencion-pauta",
    division: "mecanica",
    num: "01",
    title: "Mantención Preventiva por Kilometraje",
    desc: "Revisiones periódicas de 10.000 a 100.000+ km siguiendo rigurosamente la pauta oficial de cada fabricante. Inspección multipunto de 45 elementos de seguridad para mantener la garantía de tu vehículo.",
    tags: ["Pauta Oficial OEM", "Inspección 45 Puntos", "Filtros & Fluidos", "Garantía de Fábrica"],
    image: "https://images.unsplash.com/photo-1486006920555-c77dce18193b?auto=format&fit=crop&w=1200&q=80",
    highlight: "Protección de Garantía",
    sortOrder: 1,
  },
  {
    id: "scanner-diagnostico",
    division: "mecanica",
    num: "02",
    title: "Diagnóstico Scanner Computarizado",
    desc: "Detección milimétrica de fallas electrónicas, luces de Check Engine, reseteo de intervalos de mantenimiento, calibración de sensores en vivo y análisis del sistema de inyección diésel y bencina.",
    tags: ["Scanner Multimarca OBD-II", "Check Engine", "Inyección & Sensores", "Borrado de Códigos"],
    image: "https://images.unsplash.com/photo-1580273916550-e323be2ae537?auto=format&fit=crop&w=1200&q=80",
    highlight: "Precisión Electrónica",
    sortOrder: 2,
  },
  {
    id: "frenos-suspension",
    division: "mecanica",
    num: "03",
    title: "Frenos, Embrague & Tren Delantero",
    desc: "Cambio y rectificación de discos de freno, pastillas cerámicas de alto frenado, amortiguadores, bujes, terminales de dirección y sustitución de kits de embrague con repuestos certificados.",
    tags: ["Discos & Pastillas", "Tren Delantero", "Amortiguación", "Kits de Embrague"],
    image: "https://images.unsplash.com/photo-1619642751034-765dfdf7c58e?auto=format&fit=crop&w=1200&q=80",
    highlight: "Seguridad Vial Total",
    sortOrder: 3,
  },
  {
    id: "aceite-fluidos",
    division: "mecanica",
    num: "04",
    title: "Cambio de Aceite Sintético & Fluidos",
    desc: "Lubricación con aceites sintéticos certificados API / ACEA según la especificación exacta de cada motor (0W20, 5W30, 5W40). Reemplazo de filtro original y revisión de líquido de frenos y refrigerante.",
    tags: ["Aceite Sintético OEM", "Filtro de Aceite Nuevo", "Drenaje por Gravedad", "Revisión 10 Puntos"],
    image: "https://images.unsplash.com/photo-1520340356584-f9917d1eea6f?auto=format&fit=crop&w=1200&q=80",
    highlight: "Lubricación Certificada",
    sortOrder: 4,
  },
];

export const DEFAULT_CARROCERIA_CARDS: ShowcaseServiceCard[] = [
  {
    id: "desabolladura-chasis",
    division: "carroceria",
    num: "01",
    title: "Desabolladura & Tracción de Chasis",
    desc: "Reparación estructural de choques y abolladuras. Cancha de estiraje computarizada para tracción milimétrica de vigas y spotter eléctrico multifunción para conformación en frío sin debilitar la chapa.",
    tags: ["Cancha de Estiraje Láser", "Spotter Eléctrico", "Estructura & Chasis", "Línea Original"],
    image: "https://images.unsplash.com/photo-1549399542-7e3f8b79c341?auto=format&fit=crop&w=1200&q=80",
    highlight: "Geometría Milimétrica",
    sortOrder: 1,
  },
  {
    id: "pintura-horno",
    division: "carroceria",
    num: "02",
    title: "Pintura al Horno Presurizado 60°C",
    desc: "Secado térmico controlado en cabina presurizada libre de polvo y partículas. Tintometría computarizada OEM oficial para igualar el color de fábrica con micrones y barniz de alta resistencia.",
    tags: ["Cabina al Horno 60°C", "Tintometría OEM", "Garantía de Brillo", "Secado Térmico"],
    image: "https://images.unsplash.com/photo-1625047509168-a7026f36de04?auto=format&fit=crop&w=1200&q=80",
    highlight: "Acabado Libre de Polvo",
    sortOrder: 2,
  },
  {
    id: "parachoques-plasticos",
    division: "carroceria",
    num: "03",
    title: "Reparación de Parachoques & Plásticos",
    desc: "Soldadura plástica técnica por termofusión para reparar grietas, rajaduras, mascarillas y soportes de ópticas, devolviendo la resistencia estructural original y ahorrando el costo de reemplazo.",
    tags: ["Soldadura Plástica", "Termofusión", "Alineación de Focos", "Fijación Original"],
    image: "https://images.unsplash.com/photo-1617814076367-b759c7d7e738?auto=format&fit=crop&w=1200&q=80",
    highlight: "Restauración Plástica",
    sortOrder: 3,
  },
  {
    id: "pulido-detailing",
    division: "carroceria",
    num: "04",
    title: "Pulido Espejo & Detailing Cerámico",
    desc: "Corrección de barniz en varias fases para eliminar remolinos, microrrayas y manchas de agua. Aplicación de selladores cerámicos hidrofóbicos 9H de larga duración y restauración de ópticas opacas.",
    tags: ["Corrección de Barniz", "Sellado Cerámico 9H", "Efecto Hidrofóbico", "Restauración Ópticas"],
    image: "https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=1200&q=80",
    highlight: "Brillo Profundo 9H",
    sortOrder: 4,
  },
];

export const ALL_DEFAULT_SHOWCASE_CARDS: ShowcaseServiceCard[] = [
  ...DEFAULT_MECANICA_CARDS,
  ...DEFAULT_CARROCERIA_CARDS,
];
