"use server";

import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import {
  DEFAULT_SERVICES_SEED,
  getDivisionGroup,
  getSlotsForDate,
} from "@/lib/defaultServices";

export async function ensureDefaultServices() {
  try {
    const count = await prisma.service.count();
    if (count === 0) {
      for (const item of DEFAULT_SERVICES_SEED) {
        await prisma.service.upsert({
          where: { slug: item.slug },
          update: {},
          create: {
            slug: item.slug,
            name: item.name,
            category: item.category,
            description: item.description,
            durationMin: item.durationMin,
            durationLabel: item.durationLabel,
            priceFrom: item.priceFrom,
            sortOrder: item.sortOrder,
            active: true,
          },
        });
      }
    }
  } catch (error) {
    console.error("Error seeding default services:", error);
  }
}

export async function getBookingServices() {
  try {
    await ensureDefaultServices();
    const services = await prisma.service.findMany({
      where: { active: true },
      orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
    });
    return { success: true, data: services };
  } catch (error) {
    console.error("Error fetching booking services:", error);
    return { success: false, data: [] };
  }
}

function toChileDateParts(date: Date): { iso: string; time: string } {
  // Format consistently in Chile timezone (America/Santiago)
  const formatter = new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Santiago",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });
  const parts = formatter.formatToParts(date);
  const get = (t: string) => parts.find((p) => p.type === t)?.value || "00";
  const iso = `${get("year")}-${get("month")}-${get("day")}`;
  const hour = get("hour") === "24" ? "00" : get("hour");
  const time = `${hour}:${get("minute")}`;
  return { iso, time };
}

function buildChileDateTime(dateIso: string, timeSlot: string): Date {
  // Store with explicit Chile offset (-03:00 DST / -04:00 standard — use Santiago offset dynamically or -03:00)
  // Using -03:00 matches current Chile summer time and keeps round-trip consistent with America/Santiago formatter
  const [year, month, day] = dateIso.split("-").map(Number);
  const [hour, minute] = timeSlot.split(":").map(Number);
  // Compute actual offset for America/Santiago on that date
  const probeUtc = new Date(Date.UTC(year, month - 1, day, 12, 0, 0));
  const tzStr = probeUtc
    .toLocaleString("en-US", {
      timeZone: "America/Santiago",
      timeZoneName: "shortOffset",
    })
    .split("GMT")[1]; // e.g. "-3" or "-4"
  const offsetHours = tzStr ? parseInt(tzStr, 10) : -3;
  // Local time = UTC + offsetHours => UTC = local - offsetHours
  return new Date(Date.UTC(year, month - 1, day, hour - offsetHours, minute, 0));
}

export interface DayAvailabilitySummary {
  bookedTimes: string[];
  totalSlots: number;
  availableCount: number;
}

export async function getMonthAvailability(
  year: number,
  month: number, // 1-12
  divisionGroup: "MECANICA" | "CARROCERIA"
) {
  try {
    // Query a slight buffer around month start/end to handle timezone boundaries safely
    const start = new Date(Date.UTC(year, month - 1, 0, 0, 0, 0));
    const end = new Date(Date.UTC(year, month, 2, 23, 59, 59));

    const appointments = await prisma.appointment.findMany({
      where: {
        date: { gte: start, lte: end },
        status: { notIn: ["CANCELLED", "NO_SHOW"] },
      },
      include: { service: { select: { category: true } } },
    });

    const bookedByDay: Record<string, string[]> = {};

    for (const app of appointments) {
      const appDivision = getDivisionGroup(app.service.category);
      if (appDivision !== divisionGroup) continue;

      const { iso, time } = toChileDateParts(app.date);
      if (!bookedByDay[iso]) bookedByDay[iso] = [];
      if (!bookedByDay[iso].includes(time)) {
        bookedByDay[iso].push(time);
      }
    }

    const daysInMonth = new Date(year, month, 0).getDate();
    const summary: Record<string, DayAvailabilitySummary> = {};

    for (let d = 1; d <= daysInMonth; d++) {
      const iso = `${year}-${String(month).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
      const slots = getSlotsForDate(iso);
      const booked = bookedByDay[iso] || [];
      const availableCount = Math.max(
        0,
        slots.filter((s) => !booked.includes(s)).length
      );
      summary[iso] = {
        bookedTimes: booked,
        totalSlots: slots.length,
        availableCount,
      };
    }

    return { success: true, data: summary };
  } catch (error) {
    console.error("Error fetching month availability:", error);
    return { success: false, data: {} as Record<string, DayAvailabilitySummary> };
  }
}

export async function getDaySlots(
  dateIso: string,
  divisionGroup: "MECANICA" | "CARROCERIA"
) {
  try {
    const slots = getSlotsForDate(dateIso);
    if (slots.length === 0) {
      return { success: true, slots: [] as { time: string; available: boolean }[] };
    }

    const [y, m, d] = dateIso.split("-").map(Number);
    const start = new Date(Date.UTC(y, m - 1, d - 1, 0, 0, 0));
    const end = new Date(Date.UTC(y, m - 1, d + 1, 23, 59, 59));

    const appointments = await prisma.appointment.findMany({
      where: {
        date: { gte: start, lte: end },
        status: { notIn: ["CANCELLED", "NO_SHOW"] },
      },
      include: { service: { select: { category: true } } },
    });

    const bookedTimes = new Set<string>();
    for (const app of appointments) {
      if (getDivisionGroup(app.service.category) !== divisionGroup) continue;
      const { iso, time } = toChileDateParts(app.date);
      if (iso === dateIso) {
        bookedTimes.add(time);
      }
    }

    return {
      success: true,
      slots: slots.map((time) => ({
        time,
        available: !bookedTimes.has(time),
      })),
    };
  } catch (error) {
    console.error("Error fetching day slots:", error);
    const slots = getSlotsForDate(dateIso);
    return {
      success: false,
      slots: slots.map((time) => ({ time, available: true })),
    };
  }
}

const createBookingSchema = z.object({
  serviceId: z.string().min(1, "Debes seleccionar un servicio"),
  dateIso: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Fecha inválida"),
  timeSlot: z.string().regex(/^\d{2}:\d{2}$/, "Hora inválida"),
  clientName: z.string().trim().min(2, "Ingresa tu nombre completo"),
  clientPhone: z.string().trim().min(7, "Ingresa un teléfono válido"),
  clientEmail: z.string().trim().email("Correo inválido").optional().or(z.literal("")),
  contactMethod: z.enum(["whatsapp", "llamada", "correo"]).default("whatsapp"),
  make: z.string().trim().min(1, "Ingresa la marca del vehículo"),
  model: z.string().trim().min(1, "Ingresa el modelo del vehículo"),
  year: z.string().trim().optional(),
  plateNumber: z.string().trim().min(5, "Ingresa una patente válida").max(10),
  color: z.string().trim().optional(),
  paintCode: z.string().trim().optional(),
  mileage: z.string().trim().optional(),
  selectedParts: z.array(z.string()).optional(),
  notes: z.string().trim().optional(),
});

export type CreateBookingInput = z.infer<typeof createBookingSchema>;

export async function createBooking(input: CreateBookingInput) {
  try {
    const parsed = createBookingSchema.safeParse(input);
    if (!parsed.success) {
      const firstError = parsed.error.issues[0]?.message || "Revisa los datos ingresados.";
      return { success: false, error: firstError };
    }

    const data = parsed.data;
    const service = await prisma.service.findUnique({
      where: { id: data.serviceId },
    });

    if (!service || !service.active) {
      return { success: false, error: "El servicio seleccionado ya no está disponible." };
    }

    const divisionGroup = getDivisionGroup(service.category);

    // Server-side availability verification to prevent double-booking
    const dayCheck = await getDaySlots(data.dateIso, divisionGroup);
    const targetSlot = dayCheck.slots.find((s) => s.time === data.timeSlot);
    if (!targetSlot || !targetSlot.available) {
      return {
        success: false,
        error: "Ese horario acaba de ser reservado. Por favor elige otra hora disponible.",
      };
    }

    const appointmentDate = buildChileDateTime(data.dateIso, data.timeSlot);
    const randomNum = Math.floor(1000 + Math.random() * 9000);
    const bookingCode = `QM-${randomNum}`;

    const created = await prisma.appointment.create({
      data: {
        bookingCode,
        clientName: data.clientName,
        clientPhone: data.clientPhone,
        clientEmail: data.clientEmail || null,
        contactMethod: data.contactMethod,
        plateNumber: data.plateNumber.toUpperCase(),
        brandModel: `${data.make} ${data.model}`.trim(),
        year: data.year || null,
        color: data.color || null,
        paintCode: data.paintCode || null,
        mileage: data.mileage || null,
        selectedParts:
          data.selectedParts && data.selectedParts.length > 0
            ? data.selectedParts.join(", ")
            : null,
        serviceId: service.id,
        date: appointmentDate,
        notes: data.notes || null,
        estimatedPrice: service.priceFrom,
        estimatedDuration: service.durationLabel || `${service.durationMin} min`,
        status: "PENDING",
      },
      include: { service: true },
    });

    revalidatePath("/admin");

    return {
      success: true,
      data: {
        id: created.id,
        bookingCode: created.bookingCode || bookingCode,
        serviceName: created.service.name,
        category: created.service.category,
        estimatedPrice: created.estimatedPrice,
        estimatedDuration: created.estimatedDuration,
        dateIso: data.dateIso,
        timeSlot: data.timeSlot,
        brandModel: created.brandModel,
        plateNumber: created.plateNumber,
        clientName: created.clientName,
        contactMethod: created.contactMethod,
      },
    };
  } catch (error) {
    console.error("Error creating booking:", error);
    return {
      success: false,
      error: "No se pudo guardar la reserva. Intenta nuevamente en unos segundos.",
    };
  }
}
