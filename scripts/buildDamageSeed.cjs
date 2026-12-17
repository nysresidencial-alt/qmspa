/* Genera src/data/damageSeed.json a partir de las guías Excel (DyP y Mecánica).
 * Uso: node scripts/buildDamageSeed.cjs <Guia_DyP.xlsx> <Guia_Mecanica.xlsx>
 * Solo exporta líneas anónimas (sin patente, cliente, vehículo ni N° de presupuesto/OT). */
const X = require("xlsx");
const fs = require("fs");
const path = require("path");

const [dypFile, mechFile] = process.argv.slice(2);
if (!dypFile || !mechFile) {
  console.error("Uso: node scripts/buildDamageSeed.cjs <DyP.xlsx> <Mecanica.xlsx>");
  process.exit(1);
}

const num = (v) => (typeof v === "number" && isFinite(v) ? Math.round(v * 100) / 100 : 0);

// ---- DyP ----
const dypWb = X.readFile(dypFile);
const dypBase = X.utils.sheet_to_json(dypWb.Sheets["Base"], { range: 3 });
const dyp = dypBase
  .filter((r) => r["Usar"] === "Sí" && r["Zona"] && r["Pieza"] && r["Trabajo"])
  .map((r) => [r["Zona"], r["Pieza"], r["Trabajo"], r["Tipo"] || "", num(r["Horas o unidades"]), num(r["Precio neto ($)"])]);

// Orden de zonas/piezas según la hoja Guía
const dypGuide = X.utils.sheet_to_json(dypWb.Sheets["Guía"], { header: 1 }).slice(7);
const dypCatalog = dypGuide
  .filter((r) => r[0] && r[1])
  .map((r) => [r[0], r[1]]);

// ---- Mecánica ----
const mechWb = X.readFile(mechFile);
const mechGuide = X.utils.sheet_to_json(mechWb.Sheets["Guía"], { header: 1 }).slice(8);
const jobGroup = {};
const mechCatalog = [];
for (const r of mechGuide) {
  if (r[0] && r[1]) {
    jobGroup[r[1]] = r[0];
    mechCatalog.push([r[0], r[1]]);
  }
}
const mechBase = X.utils.sheet_to_json(mechWb.Sheets["Base"], { range: 3 });
const mech = mechBase
  .filter((r) => r["Usar"] === "Sí" && r["Un solo trabajo"] === "Sí" && jobGroup[r["Trabajo"]])
  .map((r) => [
    jobGroup[r["Trabajo"]],
    r["Trabajo"],
    r["Tipo"] || "",
    num(r["Mano de obra ($)"]),
    num(r["Repuestos, venta ($)"]),
    num(r["Total neto ($)"]),
  ]);

const out = {
  generatedAt: new Date().toISOString().slice(0, 10),
  rates: { dypRepair: 50000, dypRemount: 25000, dypPaint: 55000, mechHour: 35000, iva: 0.19 },
  dyp: { catalog: dypCatalog, rows: dyp },
  mech: { catalog: mechCatalog, rows: mech },
};
const target = path.join(__dirname, "..", "src", "data", "damageSeed.json");
fs.writeFileSync(target, JSON.stringify(out));
console.log("OK", target, "dyp:", dyp.length, "mech:", mech.length, "catDyp:", dypCatalog.length, "catMech:", mechCatalog.length);
