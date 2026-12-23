export type View2D = "left" | "right" | "front" | "rear";

export interface ViewAsset {
  src: string;
  width: number;
  height: number;
  mirror?: boolean;
}

export interface ZoneDef {
  id: string;
  label: string;
  pts: [number, number][];
}

export interface LocalVehicleSpec {
  key: string;
  make: string;
  model: string;
  views: Record<View2D, ViewAsset>;
  zones: Record<View2D, ZoneDef[]>;
}

const mirrorPts = (pts: [number, number][], width: number): [number, number][] =>
  pts.map(([x, y]) => [width - x, y]);

const swapSideId = (id: string) =>
  id.endsWith("_izq") ? id.replace(/_izq$/, "_der") : id.endsWith("_der") ? id.replace(/_der$/, "_izq") : id;

const swapSideLabel = (label: string) =>
  label.includes("izq.") ? label.replace("izq.", "der.") : label.includes("der.") ? label.replace("der.", "izq.") : label;

const MAXUS_T60_LEFT_ZONES: ZoneDef[] = [
  { id: "parachoque_del", label: "Parachoque delantero", pts: [[42, 232], [85, 232], [85, 310], [42, 300]] },
  { id: "optico_izq", label: "Óptico delantero izq.", pts: [[46, 200], [92, 200], [92, 232], [46, 232]] },
  { id: "capot", label: "Capot", pts: [[58, 178], [220, 165], [222, 195], [56, 205]] },
  { id: "tapabarro_izq", label: "Tapabarro izq.", pts: [[86, 196], [224, 192], [224, 298], [188, 298], [174, 245], [116, 245], [100, 298], [86, 298]] },
  { id: "parabrisas", label: "Parabrisas", pts: [[218, 170], [306, 122], [322, 134], [234, 184]] },
  { id: "techo", label: "Techo", pts: [[306, 115], [516, 115], [516, 134], [306, 134]] },
  { id: "espejo_izq", label: "Espejo izq.", pts: [[230, 166], [268, 166], [268, 198], [230, 198]] },
  { id: "puerta_del_izq", label: "Puerta delantera izq.", pts: [[226, 134], [386, 134], [386, 306], [226, 306]] },
  { id: "puerta_tras_izq", label: "Puerta trasera izq.", pts: [[388, 134], [520, 134], [520, 306], [388, 306]] },
  { id: "zocalo_izq", label: "Zócalo izq.", pts: [[216, 306], [516, 306], [516, 330], [216, 330]] },
  { id: "caja", label: "Pick up (caja)", pts: [[522, 180], [744, 186], [736, 302], [642, 302], [626, 245], [558, 245], [540, 302], [522, 302]] },
  { id: "foco_izq", label: "Foco trasero izq.", pts: [[726, 198], [755, 198], [755, 260], [726, 260]] },
  { id: "parachoque_tras", label: "Parachoque trasero", pts: [[718, 264], [758, 264], [758, 308], [718, 308]] },
];

export const LOCAL_VEHICLES: LocalVehicleSpec[] = [
  {
    key: "maxus|t60",
    make: "Maxus",
    model: "T60",
    views: {
      left: { src: "/vehicles/maxus-t60/left.jpg", width: 800, height: 484 },
      right: { src: "/vehicles/maxus-t60/left.jpg", width: 800, height: 484, mirror: true },
      front: { src: "/vehicles/maxus-t60/front.png", width: 329, height: 390 },
      rear: { src: "/vehicles/maxus-t60/rear.jpg", width: 474, height: 564 },
    },
    zones: {
      left: MAXUS_T60_LEFT_ZONES,
      right: MAXUS_T60_LEFT_ZONES.map((z) => ({
        id: swapSideId(z.id),
        label: swapSideLabel(z.label),
        pts: mirrorPts(z.pts, 800),
      })),
      front: [
        { id: "techo", label: "Techo", pts: [[84, 74], [245, 74], [245, 96], [84, 96]] },
        { id: "parabrisas", label: "Parabrisas", pts: [[56, 96], [273, 96], [282, 152], [47, 152]] },
        { id: "espejo_der", label: "Espejo der.", pts: [[10, 132], [44, 132], [44, 162], [10, 162]] },
        { id: "espejo_izq", label: "Espejo izq.", pts: [[285, 132], [319, 132], [319, 162], [285, 162]] },
        { id: "capot", label: "Capot", pts: [[24, 152], [305, 152], [292, 186], [37, 186]] },
        { id: "optico_der", label: "Óptico delantero der.", pts: [[14, 182], [82, 182], [82, 206], [14, 206]] },
        { id: "optico_izq", label: "Óptico delantero izq.", pts: [[247, 182], [315, 182], [315, 206], [247, 206]] },
        { id: "tapabarro_der", label: "Tapabarro der.", pts: [[0, 206], [28, 206], [28, 286], [0, 286]] },
        { id: "tapabarro_izq", label: "Tapabarro izq.", pts: [[301, 206], [329, 206], [329, 286], [301, 286]] },
        { id: "parachoque_del", label: "Parachoque delantero", pts: [[26, 186], [303, 186], [303, 306], [26, 306]] },
      ],
      rear: [
        { id: "techo", label: "Techo", pts: [[118, 52], [356, 52], [356, 82], [118, 82]] },
        { id: "luneta", label: "Luneta trasera", pts: [[84, 82], [390, 82], [404, 158], [70, 158]] },
        { id: "foco_izq", label: "Foco trasero izq.", pts: [[4, 198], [50, 198], [50, 326], [4, 326]] },
        { id: "foco_der", label: "Foco trasero der.", pts: [[424, 198], [470, 198], [470, 326], [424, 326]] },
        { id: "caja", label: "Pick up (caja)", pts: [[50, 166], [424, 166], [424, 344], [50, 344]] },
        { id: "parachoque_tras", label: "Parachoque trasero", pts: [[0, 344], [474, 344], [474, 428], [0, 428]] },
      ],
    },
  },
];

export function findLocalVehicle(make: string, model: string): LocalVehicleSpec | null {
  const mk = make.trim().toLowerCase();
  const md = model.trim().toLowerCase();
  if (!mk || !md) return null;
  return (
    LOCAL_VEHICLES.find(
      (v) => v.make.toLowerCase() === mk && (md === v.model.toLowerCase() || md.includes(v.model.toLowerCase()))
    ) ?? null
  );
}
