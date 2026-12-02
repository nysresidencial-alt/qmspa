"use server";

import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { ensureDefaultServices } from "./booking";
import { requireAdminSession } from "@/lib/adminAuth";
import { createSupabaseAdminClient } from "@/lib/supabase/server";
import type { ServiceCategory } from "@prisma/client";

// Public read-only: used by RecentRepairsSection on homepage & Admin
export async function getShowcaseWorks() {
  try {
    const works = await prisma.showcaseWork.findMany({
      orderBy: { createdAt: "desc" },
    });
    return { success: true, data: works };
  } catch (error) {
    console.error("Error fetching showcase works:", error);
    return { success: false, data: [] };
  }
}

export async function createShowcaseWork(formData: {
  title: string;
  category: string;
  vehicle: string;
  repairTime?: string;
  description?: string;
  beforeImage: string;
  afterImage: string;
}) {
  try {
    await requireAdminSession();
    const work = await prisma.showcaseWork.create({
      data: {
        title: formData.title,
        category: formData.category,
        vehicle: formData.vehicle,
        repairTime: formData.repairTime || "3 días",
        description: formData.description,
        beforeImage: formData.beforeImage,
        afterImage: formData.afterImage,
      },
    });

    revalidatePath("/admin");
    revalidatePath("/");
    return { success: true, data: work };
  } catch (error) {
    if (error instanceof Error && error.message === "UNAUTHORIZED") {
      return { success: false, error: "Sesión expirada. Inicia sesión nuevamente." };
    }
    console.error("Error creating showcase work:", error);
    return { success: false, error: "No se pudo guardar la reparación" };
  }
}

function extractStoragePath(url: string): string | null {
  const marker = "/storage/v1/object/public/showcase-works/";
  const idx = url.indexOf(marker);
  if (idx === -1) return null;
  return decodeURIComponent(url.slice(idx + marker.length));
}

export async function deleteShowcaseWork(id: string) {
  try {
    await requireAdminSession();
    const existing = await prisma.showcaseWork.findUnique({ where: { id } });
    await prisma.showcaseWork.delete({
      where: { id },
    });

    // Clean up files in Supabase Storage if they belong to our showcase-works bucket
    if (existing) {
      const paths = [
        extractStoragePath(existing.beforeImage),
        extractStoragePath(existing.afterImage),
      ].filter((p): p is string => Boolean(p));

      if (paths.length > 0) {
        try {
          const admin = createSupabaseAdminClient();
          await admin.storage.from("showcase-works").remove(paths);
        } catch (storageErr) {
          console.error("Non-fatal error removing storage images:", storageErr);
        }
      }
    }

    revalidatePath("/admin");
    revalidatePath("/");
    return { success: true };
  } catch (error) {
    console.error("Error deleting showcase work:", error);
    return { success: false };
  }
}

export async function getAppointments() {
  try {
    await requireAdminSession();
    const appointments = await prisma.appointment.findMany({
      orderBy: { date: "desc" },
      include: { service: true },
    });
    return { success: true, data: appointments };
  } catch (error) {
    console.error("Error fetching appointments:", error);
    return { success: false, data: [] };
  }
}

export async function updateAppointmentStatus(
  id: string,
  status: "PENDING" | "CONFIRMED" | "COMPLETED" | "CANCELLED"
) {
  try {
    await requireAdminSession();
    await prisma.appointment.update({
      where: { id },
      data: { status },
    });

    revalidatePath("/admin");
    revalidatePath("/");
    return { success: true };
  } catch (error) {
    console.error("Error updating appointment status:", error);
    return { success: false };
  }
}

export async function deleteAppointment(id: string) {
  try {
    await requireAdminSession();
    await prisma.appointment.delete({
      where: { id },
    });

    revalidatePath("/admin");
    revalidatePath("/");
    return { success: true };
  } catch (error) {
    console.error("Error deleting appointment:", error);
    return { success: false };
  }
}

// --- SERVICES CATALOG CRUD (Protected: Admin only) ---

function slugify(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export async function getAllServicesAdmin() {
  try {
    await requireAdminSession();
    await ensureDefaultServices();
    const services = await prisma.service.findMany({
      orderBy: [{ category: "asc" }, { sortOrder: "asc" }, { createdAt: "asc" }],
      include: {
        _count: {
          select: { appointments: true },
        },
      },
    });
    return { success: true, data: services };
  } catch (error) {
    console.error("Error fetching admin services:", error);
    return { success: false, data: [] };
  }
}

export async function createServiceAdmin(input: {
  name: string;
  category: ServiceCategory;
  description: string;
  priceFrom: number | null;
  durationMin: number;
  durationLabel: string;
}) {
  try {
    await requireAdminSession();
    const baseSlug = slugify(input.name) || "servicio";
    const uniqueSlug = `${baseSlug}-${Date.now().toString(36).slice(-4)}`;

    const created = await prisma.service.create({
      data: {
        slug: uniqueSlug,
        name: input.name.trim(),
        category: input.category,
        description: input.description.trim(),
        priceFrom: input.priceFrom && input.priceFrom > 0 ? input.priceFrom : null,
        durationMin: input.durationMin > 0 ? input.durationMin : 60,
        durationLabel: input.durationLabel.trim() || `${input.durationMin} min`,
        active: true,
      },
    });

    revalidatePath("/admin");
    revalidatePath("/");
    return { success: true, data: created };
  } catch (error) {
    if (error instanceof Error && error.message === "UNAUTHORIZED") {
      return { success: false, error: "Sesión expirada. Inicia sesión nuevamente." };
    }
    console.error("Error creating service:", error);
    return { success: false, error: "No se pudo crear el servicio." };
  }
}

export async function updateServiceAdmin(
  id: string,
  input: {
    name?: string;
    category?: ServiceCategory;
    description?: string;
    priceFrom?: number | null;
    durationMin?: number;
    durationLabel?: string;
    active?: boolean;
  }
) {
  try {
    await requireAdminSession();
    const updated = await prisma.service.update({
      where: { id },
      data: {
        ...(input.name !== undefined ? { name: input.name.trim() } : {}),
        ...(input.category !== undefined ? { category: input.category } : {}),
        ...(input.description !== undefined ? { description: input.description.trim() } : {}),
        ...(input.priceFrom !== undefined
          ? { priceFrom: input.priceFrom && input.priceFrom > 0 ? input.priceFrom : null }
          : {}),
        ...(input.durationMin !== undefined ? { durationMin: input.durationMin } : {}),
        ...(input.durationLabel !== undefined ? { durationLabel: input.durationLabel.trim() } : {}),
        ...(input.active !== undefined ? { active: input.active } : {}),
      },
    });

    revalidatePath("/admin");
    revalidatePath("/");
    return { success: true, data: updated };
  } catch (error) {
    if (error instanceof Error && error.message === "UNAUTHORIZED") {
      return { success: false, error: "Sesión expirada. Inicia sesión nuevamente." };
    }
    console.error("Error updating service:", error);
    return { success: false, error: "No se pudo actualizar el servicio." };
  }
}

export async function deleteServiceAdmin(id: string) {
  try {
    await requireAdminSession();
    const appCount = await prisma.appointment.count({ where: { serviceId: id } });
    if (appCount > 0) {
      await prisma.service.update({
        where: { id },
        data: { active: false },
      });
      revalidatePath("/admin");
      revalidatePath("/");
      return {
        success: true,
        softDeleted: true,
        message: "El servicio tenía citas asociadas, por lo que se ocultó en lugar de eliminarse.",
      };
    }

    await prisma.service.delete({ where: { id } });
    revalidatePath("/admin");
    revalidatePath("/");
    return { success: true, softDeleted: false };
  } catch (error) {
    if (error instanceof Error && error.message === "UNAUTHORIZED") {
      return { success: false, error: "Sesión expirada. Inicia sesión nuevamente." };
    }
    console.error("Error deleting service:", error);
    return { success: false, error: "No se pudo eliminar el servicio." };
  }
}
