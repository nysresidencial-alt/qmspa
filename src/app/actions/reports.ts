"use server";

import { prisma } from "@/lib/prisma";
import { requireGerenciaSession, requireSuperAdminSession } from "@/lib/adminAuth";
import type { OilAnalyticsReport } from "@/lib/oilAnalytics";
import type { Prisma } from "@prisma/client";

const OIL_REPORT_KEY = "oil_consumption";

export interface PublishedOilReportEnvelope {
  report: OilAnalyticsReport;
  publishedBy: string;
  publishedAt: string;
}

/**
 * Accessible to `gerencia` and `super_admin` (read-only).
 * Returns the latest oil telemetry report published to Supabase PostgreSQL.
 */
export async function getPublishedOilReportAction(): Promise<{
  success: boolean;
  data: PublishedOilReportEnvelope | null;
  error?: string;
}> {
  try {
    await requireGerenciaSession();
    const snap = await prisma.biReportSnapshot.findUnique({
      where: { reportKey: OIL_REPORT_KEY },
    });

    if (!snap) {
      return { success: true, data: null };
    }

    return {
      success: true,
      data: {
        report: snap.payload as unknown as OilAnalyticsReport,
        publishedBy: snap.publishedBy,
        publishedAt: snap.publishedAt.toISOString(),
      },
    };
  } catch (err) {
    console.error("Error loading published oil report:", err);
    return {
      success: false,
      data: null,
      error: "No se pudo cargar el reporte publicado.",
    };
  }
}

/**
 * Strictly `super_admin` only (`informatica@nys.cl`).
 * Saves/publishes a freshly parsed oil analytics report into Supabase PostgreSQL
 * so `gerencia` can view and export it from any device without uploading CSVs.
 */
export async function savePublishedOilReportAction(
  report: OilAnalyticsReport
): Promise<{
  success: boolean;
  publishedBy?: string;
  publishedAt?: string;
  error?: string;
}> {
  try {
    const admin = await requireSuperAdminSession();

    if (!report || !Array.isArray(report.oils) || !Array.isArray(report.orders)) {
      return { success: false, error: "Estructura de reporte inválida." };
    }

    const sanitized: OilAnalyticsReport = {
      ...report,
      isDemo: false,
    };

    const now = new Date();
    const saved = await prisma.biReportSnapshot.upsert({
      where: { reportKey: OIL_REPORT_KEY },
      create: {
        reportKey: OIL_REPORT_KEY,
        title: "Reporte de Consumo de Aceite QM SpA",
        payload: sanitized as unknown as Prisma.InputJsonValue,
        publishedBy: admin.email,
        publishedAt: now,
      },
      update: {
        payload: sanitized as unknown as Prisma.InputJsonValue,
        publishedBy: admin.email,
        publishedAt: now,
      },
    });

    return {
      success: true,
      publishedBy: saved.publishedBy,
      publishedAt: saved.publishedAt.toISOString(),
    };
  } catch (err) {
    console.error("Error publishing oil report:", err);
    return {
      success: false,
      error:
        err instanceof Error && err.message === "FORBIDDEN"
          ? "Solo el Super Admin (Informática) puede cargar o actualizar datos de reportes."
          : "No se pudo publicar el reporte en Supabase.",
    };
  }
}

/**
 * Strictly `super_admin` only. Deletes the currently published snapshot.
 */
export async function deletePublishedOilReportAction(): Promise<{
  success: boolean;
  error?: string;
}> {
  try {
    await requireSuperAdminSession();
    await prisma.biReportSnapshot.deleteMany({
      where: { reportKey: OIL_REPORT_KEY },
    });
    return { success: true };
  } catch (err) {
    console.error("Error deleting published oil report:", err);
    return { success: false, error: "No se pudo eliminar el reporte publicado." };
  }
}
