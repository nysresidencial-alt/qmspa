"use server";

import { randomUUID } from "crypto";
import { prisma } from "@/lib/prisma";
import { requireViewPermission } from "@/lib/adminAuth";
import type { Prisma } from "@prisma/client";
import type { DamageDomain, DypLine, MechLine } from "@/lib/damageGuide";

/**
 * Los precios cargados manualmente se guardan en BiReportSnapshot (JSON) con una
 * clave por dominio, igual que los reportes BI: no requiere migración de esquema.
 */
const KEY: Record<DamageDomain, string> = {
  dyp: "damage_manual_dyp",
  mech: "damage_manual_mech",
};
const TITLE: Record<DamageDomain, string> = {
  dyp: "Evaluación de daños: precios manuales DyP",
  mech: "Evaluación de daños: precios manuales Mecánica",
};

type Entry = (DypLine | MechLine) & { id: string };

async function readEntries(domain: DamageDomain): Promise<Entry[]> {
  const snap = await prisma.biReportSnapshot.findUnique({ where: { reportKey: KEY[domain] } });
  const payload = snap?.payload as { entries?: Entry[] } | null | undefined;
  return Array.isArray(payload?.entries) ? payload!.entries! : [];
}

async function writeEntries(domain: DamageDomain, entries: Entry[], by: string) {
  const payload = { entries } as unknown as Prisma.InputJsonValue;
  await prisma.biReportSnapshot.upsert({
    where: { reportKey: KEY[domain] },
    create: { reportKey: KEY[domain], title: TITLE[domain], payload, publishedBy: by },
    update: { payload, publishedBy: by },
  });
}

const str = (v: unknown, max = 120) => (typeof v === "string" ? v.trim().slice(0, max) : "");
const money = (v: unknown) => {
  const n = Number(v);
  return Number.isFinite(n) && n >= 0 && n < 1e9 ? Math.round(n) : NaN;
};
const qtyNum = (v: unknown) => {
  const n = Number(v);
  return Number.isFinite(n) && n >= 0 && n < 10000 ? Math.round(n * 100) / 100 : NaN;
};

export async function getManualPricesAction(domain: DamageDomain): Promise<{
  success: boolean;
  entries: Entry[];
  error?: string;
}> {
  try {
    await requireViewPermission("damage");
    return { success: true, entries: await readEntries(domain) };
  } catch (err) {
    console.error("getManualPricesAction", err);
    return { success: false, entries: [], error: "No se pudieron cargar los precios manuales." };
  }
}

export async function addManualPriceAction(
  domain: DamageDomain,
  raw: Record<string, unknown>
): Promise<{ success: boolean; entry?: Entry; error?: string }> {
  try {
    const admin = await requireViewPermission("damage");
    const base = {
      id: randomUUID(),
      manual: true as const,
      createdAt: new Date().toISOString(),
      createdBy: admin.email,
      note: str(raw.note, 200),
      group: str(raw.group),
      item: str(raw.item),
      type: str(raw.type),
    };
    if (!base.item || !base.group) return { success: false, error: "Falta la pieza o trabajo." };

    let entry: Entry;
    if (domain === "dyp") {
      const work = str(raw.work);
      const price = money(raw.price);
      const qty = qtyNum(raw.qty);
      if (!work || Number.isNaN(price) || price <= 0) return { success: false, error: "Precio inválido." };
      entry = { ...base, work, price, qty: Number.isNaN(qty) ? 0 : qty };
    } else {
      const labor = money(raw.labor);
      const parts = money(raw.parts);
      const total = money(raw.total);
      if (Number.isNaN(total) || total <= 0) return { success: false, error: "Precio inválido." };
      entry = { ...base, labor: Number.isNaN(labor) ? 0 : labor, parts: Number.isNaN(parts) ? 0 : parts, total };
    }

    const entries = await readEntries(domain);
    entries.push(entry);
    await writeEntries(domain, entries, admin.email);
    return { success: true, entry };
  } catch (err) {
    console.error("addManualPriceAction", err);
    return { success: false, error: "No se pudo guardar el precio." };
  }
}

export async function deleteManualPriceAction(
  domain: DamageDomain,
  id: string
): Promise<{ success: boolean; error?: string }> {
  try {
    const admin = await requireViewPermission("damage");
    const entries = await readEntries(domain);
    await writeEntries(
      domain,
      entries.filter((e) => e.id !== id),
      admin.email
    );
    return { success: true };
  } catch (err) {
    console.error("deleteManualPriceAction", err);
    return { success: false, error: "No se pudo eliminar el precio." };
  }
}
