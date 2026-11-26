"use server";

import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";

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
    console.error("Error creating showcase work:", error);
    return { success: false, error: "No se pudo guardar la reparación" };
  }
}

export async function deleteShowcaseWork(id: string) {
  try {
    await prisma.showcaseWork.delete({
      where: { id },
    });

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

export async function updateAppointmentStatus(id: string, status: "PENDING" | "CONFIRMED" | "COMPLETED" | "CANCELLED") {
  try {
    await prisma.appointment.update({
      where: { id },
      data: { status },
    });

    revalidatePath("/admin");
    return { success: true };
  } catch (error) {
    console.error("Error updating appointment status:", error);
    return { success: false };
  }
}
