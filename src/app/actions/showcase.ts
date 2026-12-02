"use server";

import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { requireAdminSession } from "@/lib/adminAuth";
import { createSupabaseAdminClient } from "@/lib/supabase/server";
import { ALL_DEFAULT_SHOWCASE_CARDS } from "@/lib/showcaseDefaults";

function extractStoragePath(url: string): string | null {
  const marker = "/storage/v1/object/public/showcase-works/";
  const idx = url.indexOf(marker);
  if (idx === -1) return null;
  return decodeURIComponent(url.slice(idx + marker.length));
}

// Public read-only: returns a map of { [cardKey]: customImageUrl }
export async function getShowcaseCardImages(): Promise<{
  success: boolean;
  data: Record<string, string>;
}> {
  try {
    const rows = await prisma.showcaseCard.findMany();
    const map: Record<string, string> = {};
    for (const row of rows) {
      map[row.key] = row.imageUrl;
    }
    return { success: true, data: map };
  } catch (error) {
    console.error("Error fetching showcase card images:", error);
    return { success: false, data: {} };
  }
}

// Admin-protected: updates image for one of the 8 "Lo que hacemos" cards
export async function updateShowcaseCardImage(key: string, imageUrl: string) {
  try {
    await requireAdminSession();

    const meta = ALL_DEFAULT_SHOWCASE_CARDS.find((c) => c.id === key);
    if (!meta) {
      return { success: false, error: "Tarjeta no encontrada." };
    }

    const existing = await prisma.showcaseCard.findUnique({ where: { key } });

    await prisma.showcaseCard.upsert({
      where: { key },
      update: { imageUrl },
      create: {
        key: meta.id,
        division: meta.division,
        num: meta.num,
        title: meta.title,
        imageUrl,
        sortOrder: meta.sortOrder,
      },
    });

    // Clean up old custom image in Supabase Storage if replaced
    if (existing && existing.imageUrl !== imageUrl) {
      const oldPath = extractStoragePath(existing.imageUrl);
      if (oldPath) {
        try {
          const admin = createSupabaseAdminClient();
          await admin.storage.from("showcase-works").remove([oldPath]);
        } catch (err) {
          console.error("Non-fatal cleanup error:", err);
        }
      }
    }

    revalidatePath("/");
    revalidatePath("/admin");
    return { success: true };
  } catch (error) {
    if (error instanceof Error && error.message === "UNAUTHORIZED") {
      return { success: false, error: "Sesión expirada. Inicia sesión nuevamente." };
    }
    console.error("Error updating showcase card image:", error);
    return { success: false, error: "No se pudo actualizar la foto." };
  }
}

// Admin-protected: resets a card back to its default photo and deletes custom storage file
export async function resetShowcaseCardImage(key: string) {
  try {
    await requireAdminSession();
    const existing = await prisma.showcaseCard.findUnique({ where: { key } });
    if (existing) {
      await prisma.showcaseCard.delete({ where: { key } });
      const oldPath = extractStoragePath(existing.imageUrl);
      if (oldPath) {
        try {
          const admin = createSupabaseAdminClient();
          await admin.storage.from("showcase-works").remove([oldPath]);
        } catch (err) {
          console.error("Non-fatal cleanup error:", err);
        }
      }
    }

    revalidatePath("/");
    revalidatePath("/admin");
    return { success: true };
  } catch (error) {
    console.error("Error resetting showcase card image:", error);
    return { success: false, error: "No se pudo restaurar la foto." };
  }
}
