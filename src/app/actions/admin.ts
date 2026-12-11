"use server";

import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { ensureDefaultServices } from "./booking";
import { requireViewPermission } from "@/lib/adminAuth";
import { createSupabaseAdminClient } from "@/lib/supabase/server";
import type { AppointmentStatus, ServiceCategory } from "@prisma/client";
import { getDivisionGroup } from "@/lib/defaultServices";
import { getDaySlots } from "./booking";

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
    await requireViewPermission("showcase");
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
    await requireViewPermission("showcase");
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
    await requireViewPermission("appointments");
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
  status: AppointmentStatus
) {
  try {
    await requireViewPermission("appointments");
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

function buildChileDateTimeAdmin(dateIso: string, timeSlot: string): Date {
  const [year, month, day] = dateIso.split("-").map(Number);
  const [hour, minute] = timeSlot.split(":").map(Number);
  const probeUtc = new Date(Date.UTC(year, month - 1, day, 12, 0, 0));
  const tzStr = probeUtc
    .toLocaleString("en-US", {
      timeZone: "America/Santiago",
      timeZoneName: "shortOffset",
    })
    .split("GMT")[1];
  const offsetHours = tzStr ? parseInt(tzStr, 10) : -3;
  return new Date(Date.UTC(year, month - 1, day, hour - offsetHours, minute, 0));
}

export async function createReceptionAppointmentAction(input: {
  serviceId: string;
  dateIso: string;
  timeSlot: string;
  clientName: string;
  clientPhone: string;
  plateNumber: string;
  brandModel?: string;
  year?: string;
  notes?: string;
  status?: "CONFIRMED" | "ARRIVED" | "PENDING";
  allowOverbook?: boolean;
}) {
  try {
    await requireViewPermission("appointments");

    const service = await prisma.service.findUnique({
      where: { id: input.serviceId },
    });
    if (!service) {
      return { success: false, error: "Servicio no encontrado." };
    }

    if (!input.clientName.trim() || !input.clientPhone.trim() || !input.plateNumber.trim()) {
      return { success: false, error: "Completa nombre, teléfono y patente." };
    }

    if (!input.allowOverbook) {
      const divisionGroup = getDivisionGroup(service.category);
      const dayCheck = await getDaySlots(input.dateIso, divisionGroup);
      const slot = dayCheck.slots.find((s) => s.time === input.timeSlot);
      if (slot && !slot.available) {
        return {
          success: false,
          error: "Ese horario ya está ocupado. Activa 'Sobrecupo' si deseas agendarlo igual.",
        };
      }
    }

    const appointmentDate = buildChileDateTimeAdmin(input.dateIso, input.timeSlot);
    const bookingCode = `QM-${Math.floor(1000 + Math.random() * 9000)}`;

    const created = await prisma.appointment.create({
      data: {
        bookingCode,
        clientName: input.clientName.trim(),
        clientPhone: input.clientPhone.trim(),
        contactMethod: "llamada",
        plateNumber: input.plateNumber.trim().toUpperCase(),
        brandModel: input.brandModel?.trim() || null,
        year: input.year?.trim() || null,
        serviceId: service.id,
        date: appointmentDate,
        status: input.status || "CONFIRMED",
        notes: input.notes?.trim() || null,
        estimatedPrice: service.priceFrom ?? null,
        estimatedDuration: service.durationLabel || `${service.durationMin} min`,
      },
      include: { service: true },
    });

    revalidatePath("/admin");
    revalidatePath("/");
    return { success: true, data: created };
  } catch (error) {
    if (error instanceof Error && error.message === "UNAUTHORIZED") {
      return { success: false, error: "Sesión expirada. Inicia sesión nuevamente." };
    }
    console.error("Error creating reception appointment:", error);
    return { success: false, error: "No se pudo agendar la cita." };
  }
}

export async function deleteAppointment(id: string) {
  try {
    await requireViewPermission("appointments");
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
    // Needed by both Services manager and Reception quick-booking modal
    const session = await requireViewPermission("services").catch(() =>
      requireViewPermission("appointments")
    );
    void session;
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
    await requireViewPermission("services");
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
    await requireViewPermission("services");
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
    await requireViewPermission("services");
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
