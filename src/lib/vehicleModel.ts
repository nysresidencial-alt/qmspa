/**
 * Modelo 3D procedural de un vehículo (sin assets externos ni licencias).
 * Cada pieza seleccionable está ligada por nombre a una pieza del catálogo de la guía de precios.
 * Ejes: +x = frente del auto, +y = arriba, +z = lado derecho del auto.
 */

export type BodyType = "sedan" | "suv" | "pickup" | "van";

export const BODY_LABEL: Record<BodyType, string> = {
  sedan: "Auto / Sedán",
  suv: "SUV",
  pickup: "Camioneta",
  van: "Furgón",
};

/** Tipo de vehículo usado en la guía de precios DyP. */
export const BODY_TO_GUIDE_TYPE: Record<BodyType, string> = {
  sedan: "Auto",
  suv: "SUV",
  pickup: "Camioneta",
  van: "Camión, bus o furgón",
};

export type Material = "body" | "glass" | "light" | "tail" | "trim";

export type MeshDef =
  | { kind: "box"; size: [number, number, number]; pos: [number, number, number]; rotZ?: number }
  | { kind: "prism"; pts: [number, number][]; depth: number };

export interface PartDef {
  id: string;
  /** Pieza del catálogo de la guía (clave de precios). */
  piece: string;
  label: string;
  material: Material;
  meshes: MeshDef[];
}

export interface DecorDef {
  material: Material | "dark" | "tire" | "rim";
  mesh: MeshDef | { kind: "wheel"; pos: [number, number, number]; radius: number; width: number };
}

export interface VehicleModel {
  parts: PartDef[];
  decor: DecorDef[];
  length: number;
  width: number;
  height: number;
}

interface Cfg {
  trunk: number;
  cab: number;
  hood: number;
  roof: number;
  belt: number;
  ws: number; // avance horizontal del parabrisas
  rw: number; // avance horizontal de la luneta (0 = vertical)
  wheelbase: number;
  rearDoor: boolean;
}

const CFG: Record<BodyType, Cfg> = {
  sedan: { trunk: 1.0, cab: 2.1, hood: 1.2, roof: 1.45, belt: 0.95, ws: 0.6, rw: 0.5, wheelbase: 2.7, rearDoor: true },
  suv: { trunk: 0, cab: 2.9, hood: 1.1, roof: 1.7, belt: 1.0, ws: 0.6, rw: 0, wheelbase: 2.7, rearDoor: true },
  pickup: { trunk: 1.6, cab: 1.9, hood: 1.2, roof: 1.8, belt: 1.05, ws: 0.5, rw: 0, wheelbase: 3.1, rearDoor: true },
  van: { trunk: 0, cab: 3.3, hood: 0.7, roof: 2.1, belt: 1.05, ws: 0.4, rw: 0, wheelbase: 3.0, rearDoor: false },
};

const W = 1.85;
const BUMP = 0.25;
const DOOR = 0.95;

/** Losa delgada entre dos puntos del perfil lateral (x,y), desplazada hacia afuera. */
function slab(
  p0: [number, number],
  p1: [number, number],
  thick: number,
  width: number,
  offset: number,
  up: boolean
): MeshDef {
  const dx = p1[0] - p0[0];
  const dy = p1[1] - p0[1];
  const len = Math.hypot(dx, dy);
  let nx = -dy / len;
  let ny = dx / len;
  if ((up && ny < 0) || (!up && ny > 0)) {
    nx = -nx;
    ny = -ny;
  }
  const cx = (p0[0] + p1[0]) / 2 + nx * offset;
  const cy = (p0[1] + p1[1]) / 2 + ny * offset;
  return { kind: "box", size: [len, thick, width], pos: [cx, cy, 0], rotZ: Math.atan2(dy, dx) };
}

export function buildVehicle(body: BodyType): VehicleModel {
  const c = CFG[body];
  const L = 2 * BUMP + c.trunk + c.cab + c.hood;
  const xr = -L / 2;
  const xa = xr + BUMP + c.trunk; // inicio de la cabina
  const xb = xa + c.cab; // fin de la cabina / inicio del capot
  const xf = xb + c.hood; // fin del capot
  const xFront = L / 2;
  const belt = c.belt;
  const roofFront = xb - c.ws;
  const roofRear = xa + c.rw;
  const parts: PartDef[] = [];
  const decor: DecorDef[] = [];
  const sides: [string, string, number][] = [
    ["izq", "izq.", -1],
    ["der", "der.", 1],
  ];

  // Núcleo interior (rellena huecos) y cabina vidriada
  decor.push({
    material: "body",
    mesh: { kind: "box", size: [L - 2 * BUMP, belt - 0.3 - 0.06, W - 0.12], pos: [0, (belt + 0.3 - 0.06) / 2, 0] },
  });
  decor.push({
    material: "dark",
    mesh: {
      kind: "prism",
      pts: [
        [xb, belt - 0.02],
        [roofFront, c.roof - 0.03],
        [roofRear, c.roof - 0.03],
        [xa, belt - 0.02],
      ],
      depth: W - 0.34,
    },
  });
  // Pilar B
  decor.push({
    material: "body",
    mesh: { kind: "box", size: [0.08, c.roof - belt - 0.05, W - 0.3], pos: [xb - DOOR, (belt + c.roof) / 2, 0] },
  });
  // Frontal oscuro / rejilla
  decor.push({
    material: "dark",
    mesh: { kind: "box", size: [0.1, 0.16, W - 0.9], pos: [xFront - BUMP - 0.02, belt - 0.17, 0] },
  });

  // Parachoques
  parts.push({
    id: "parachoque_del",
    piece: "Parachoque delantero",
    label: "Parachoque delantero",
    material: "body",
    meshes: [{ kind: "box", size: [BUMP, 0.5, W], pos: [xFront - BUMP / 2, 0.53, 0] }],
  });
  parts.push({
    id: "parachoque_tras",
    piece: "Parachoque trasero",
    label: "Parachoque trasero",
    material: "body",
    meshes: [{ kind: "box", size: [BUMP, 0.5, W], pos: [xr + BUMP / 2, 0.53, 0] }],
  });

  // Capot
  parts.push({
    id: "capot",
    piece: "Capot",
    label: "Capot",
    material: "body",
    meshes: [{ kind: "box", size: [c.hood, 0.08, W - 0.16], pos: [(xb + xf) / 2, belt - 0.04, 0] }],
  });

  // Techo
  parts.push({
    id: "techo",
    piece: "Techo",
    label: "Techo",
    material: "body",
    meshes: [
      { kind: "box", size: [Math.max(0.3, roofFront - roofRear), 0.07, W - 0.3], pos: [(roofFront + roofRear) / 2, c.roof + 0.005, 0] },
    ],
  });

  // Parabrisas
  parts.push({
    id: "parabrisas",
    piece: "Parabrisas",
    label: "Parabrisas",
    material: "glass",
    meshes: [slab([xb, belt], [roofFront, c.roof - 0.03], 0.04, W - 0.34, 0.02, true)],
  });

  // Luneta
  if (c.rw > 0) {
    parts.push({
      id: "luneta",
      piece: "Luneta trasera",
      label: "Luneta trasera",
      material: "glass",
      meshes: [slab([xa, belt], [roofRear, c.roof - 0.03], 0.04, W - 0.34, 0.02, true)],
    });
  } else {
    parts.push({
      id: "luneta",
      piece: "Luneta trasera",
      label: "Luneta trasera",
      material: "glass",
      meshes: [{ kind: "box", size: [0.04, c.roof - belt - 0.05, W - 0.34], pos: [xa - 0.02, (belt + c.roof) / 2 - 0.01, 0] }],
    });
  }

  // Zona trasera según carrocería
  if (body === "sedan") {
    parts.push({
      id: "maleta",
      piece: "Maleta",
      label: "Maleta",
      material: "body",
      meshes: [{ kind: "box", size: [c.trunk, 0.08, W - 0.16], pos: [(xr + BUMP + xa) / 2, belt - 0.07, 0] }],
    });
  } else if (body === "pickup") {
    const bx = (xr + BUMP + xa) / 2;
    parts.push({
      id: "caja",
      piece: "Pick up (caja)",
      label: "Pick up (caja)",
      material: "body",
      meshes: [
        { kind: "box", size: [c.trunk, 0.06, W - 0.12], pos: [bx, 0.62, 0] },
        { kind: "box", size: [c.trunk, belt - 0.62, 0.07], pos: [bx, (belt + 0.62) / 2, -(W / 2 - 0.035)] },
        { kind: "box", size: [c.trunk, belt - 0.62, 0.07], pos: [bx, (belt + 0.62) / 2, W / 2 - 0.035] },
        { kind: "box", size: [0.07, belt - 0.62, W - 0.12], pos: [xr + BUMP + 0.035, (belt + 0.62) / 2, 0] },
        { kind: "box", size: [0.07, belt - 0.62, W - 0.12], pos: [xa - 0.035, (belt + 0.62) / 2, 0] },
      ],
    });
  } else {
    parts.push({
      id: "portalon",
      piece: "Portalón",
      label: "Portalón",
      material: "body",
      meshes: [{ kind: "box", size: [0.07, belt - 0.42, W - 0.1], pos: [xa - 0.035, (belt + 0.42) / 2, 0] }],
    });
  }

  // Luces
  for (const [sid, slabel, s] of sides) {
    parts.push({
      id: `optico_${sid}`,
      piece: "Óptico delantero",
      label: `Óptico delantero ${slabel}`,
      material: "light",
      meshes: [{ kind: "box", size: [0.22, 0.17, 0.42], pos: [xFront - BUMP - 0.08, belt - 0.17, s * (W / 2 - 0.34)] }],
    });
    parts.push({
      id: `foco_${sid}`,
      piece: "Foco trasero",
      label: `Foco trasero ${slabel}`,
      material: "tail",
      meshes: [{ kind: "box", size: [0.1, 0.17, 0.4], pos: [xr + BUMP + 0.04, belt - 0.2, s * (W / 2 - 0.3)] }],
    });
  }

  // Paneles laterales
  const doorH = belt - 0.4;
  const doorY = 0.4 + doorH / 2;
  const sideZ = W / 2 - 0.03;
  for (const [sid, slabel, s] of sides) {
    // Tapabarro (aleta delantera)
    parts.push({
      id: `tapabarro_${sid}`,
      piece: "Tapabarro",
      label: `Tapabarro ${slabel}`,
      material: "body",
      meshes: [{ kind: "box", size: [c.hood, belt - 0.3, 0.06], pos: [(xb + xf) / 2, 0.3 + (belt - 0.3) / 2, s * sideZ] }],
    });
    // Puerta delantera
    parts.push({
      id: `puerta_del_${sid}`,
      piece: "Puerta delantera",
      label: `Puerta delantera ${slabel}`,
      material: "body",
      meshes: [{ kind: "box", size: [DOOR - 0.02, doorH, 0.06], pos: [xb - DOOR / 2, doorY, s * sideZ] }],
    });
    // Puerta trasera
    if (c.rearDoor) {
      parts.push({
        id: `puerta_tras_${sid}`,
        piece: "Puerta trasera",
        label: `Puerta trasera ${slabel}`,
        material: "body",
        meshes: [{ kind: "box", size: [DOOR - 0.02, doorH, 0.06], pos: [xb - DOOR * 1.5, doorY, s * sideZ] }],
      });
    }
    // Zócalo
    const sillLen = c.rearDoor ? DOOR * 2 : DOOR;
    parts.push({
      id: `zocalo_${sid}`,
      piece: "Zócalo",
      label: `Zócalo ${slabel}`,
      material: "trim",
      meshes: [{ kind: "box", size: [sillLen, 0.1, 0.07], pos: [xb - sillLen / 2, 0.34, s * (sideZ + 0.005)] }],
    });
    // Costado / panel lateral trasero
    if (body !== "pickup") {
      const qEnd = xb - (c.rearDoor ? DOOR * 2 : DOOR);
      const qStart = xr + BUMP;
      parts.push({
        id: `costado_${sid}`,
        piece: "Costado o panel lateral",
        label: `Costado ${slabel}`,
        material: "body",
        meshes: [{ kind: "box", size: [qEnd - qStart - 0.02, belt - 0.3, 0.06], pos: [(qStart + qEnd) / 2, 0.3 + (belt - 0.3) / 2, s * sideZ] }],
      });
    }
    // Espejo
    parts.push({
      id: `espejo_${sid}`,
      piece: "Espejo retrovisor",
      label: `Espejo ${slabel}`,
      material: "body",
      meshes: [{ kind: "box", size: [0.14, 0.11, 0.17], pos: [xb - 0.12, belt + 0.1, s * (W / 2 + 0.08)] }],
    });
  }

  // Ruedas
  const frontWheelX = xb + c.hood * 0.5;
  const rearWheelX = frontWheelX - c.wheelbase;
  for (const x of [frontWheelX, rearWheelX]) {
    for (const s of [-1, 1]) {
      decor.push({ material: "tire", mesh: { kind: "wheel", pos: [x, 0.36, s * (W / 2 - 0.09)], radius: 0.36, width: 0.24 } });
    }
  }

  return { parts, decor, length: L, width: W, height: c.roof };
}

export const SEVERITY = ["leve", "medio", "grave"] as const;
export type Severity = (typeof SEVERITY)[number];
export const SEVERITY_LEVEL: Record<Severity, "low" | "typical" | "high"> = {
  leve: "low",
  medio: "typical",
  grave: "high",
};
export const SEVERITY_COLOR: Record<Severity, string> = {
  leve: "#facc15",
  medio: "#f97316",
  grave: "#dc2626",
};
