/** Catálogo de vehículos: API pública gratuita NHTSA vPIC (sin clave) + marcas frecuentes en Chile. */
const BASE = "https://vpic.nhtsa.dot.gov/api/vehicles";

const CHILE_MAKES = [
  "Chery", "MG", "JAC", "Great Wall", "Haval", "BYD", "Changan", "Geely", "Foton", "DFSK", "Maxus",
  "SsangYong", "Peugeot", "Citroën", "Renault", "Kia", "Hyundai", "Suzuki", "Mahindra", "Brilliance",
  "Lifan", "BAIC", "JMC", "Dongfeng", "Jetour", "Omoda", "Kaiyi", "GAC", "Subaru", "Mitsubishi",
  "Nissan", "Toyota", "Chevrolet", "Ford", "Mazda", "Honda", "Volkswagen", "Fiat", "Opel", "Skoda",
  "Seat", "Mercedes-Benz", "BMW", "Audi", "Volvo", "Jeep", "RAM", "Isuzu", "Mini", "Land Rover",
];

const titleCase = (s: string) =>
  s
    .toLowerCase()
    .replace(/(^|[\s-])([a-zà-ÿ])/g, (_, a: string, b: string) => a + b.toUpperCase());

let makesCache: string[] | null = null;

export async function fetchMakes(): Promise<string[]> {
  if (makesCache) return makesCache;
  try {
    const raw = typeof window !== "undefined" ? window.localStorage.getItem("qm_vpic_makes_v1") : null;
    if (raw) {
      makesCache = JSON.parse(raw) as string[];
      return makesCache;
    }
  } catch {
    /* sin caché */
  }
  const set = new Set<string>(CHILE_MAKES);
  try {
    const res = await fetch(`${BASE}/GetAllMakes?format=json`);
    const json = (await res.json()) as { Results?: { Make_Name: string }[] };
    for (const r of json.Results ?? []) if (r.Make_Name) set.add(titleCase(r.Make_Name.trim()));
    makesCache = Array.from(set).sort((a, b) => a.localeCompare(b));
    try {
      window.localStorage.setItem("qm_vpic_makes_v1", JSON.stringify(makesCache));
    } catch {
      /* ignorar */
    }
  } catch {
    makesCache = Array.from(set).sort((a, b) => a.localeCompare(b));
  }
  return makesCache;
}

export async function fetchModels(make: string, year: number): Promise<string[]> {
  try {
    const res = await fetch(
      `${BASE}/GetModelsForMakeYear/make/${encodeURIComponent(make)}/modelyear/${year}?format=json`
    );
    const json = (await res.json()) as { Results?: { Model_Name: string }[] };
    return Array.from(new Set((json.Results ?? []).map((r) => r.Model_Name))).sort((a, b) => a.localeCompare(b));
  } catch {
    return [];
  }
}
