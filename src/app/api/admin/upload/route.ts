import { NextResponse } from "next/server";
import crypto from "crypto";
import { requireAdminSession } from "@/lib/adminAuth";
import { createSupabaseAdminClient } from "@/lib/supabase/server";

const BUCKET_NAME = "showcase-works";
const MAX_UPLOAD_BYTES = 5 * 1024 * 1024; // 5 MB safety limit (optimized WebP is usually ~100-250 KB)
const ALLOWED_MIME = new Set([
  "image/webp",
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/avif",
]);

async function ensurePublicBucket() {
  const admin = createSupabaseAdminClient();
  const { data: buckets, error: listErr } = await admin.storage.listBuckets();
  if (listErr) {
    throw new Error(`Error consultando buckets de Storage: ${listErr.message}`);
  }

  const exists = (buckets || []).some((b) => b.name === BUCKET_NAME);
  if (!exists) {
    const { error: createErr } = await admin.storage.createBucket(BUCKET_NAME, {
      public: true,
      fileSizeLimit: MAX_UPLOAD_BYTES,
      allowedMimeTypes: ["image/webp", "image/jpeg", "image/png", "image/avif"],
    });
    if (createErr && !createErr.message.toLowerCase().includes("already exists")) {
      throw new Error(`No se pudo crear el bucket ${BUCKET_NAME}: ${createErr.message}`);
    }
  }
  return admin;
}

export async function POST(request: Request) {
  try {
    // 1. Verify authenticated workshop collaborator via Supabase Auth
    await requireAdminSession();
  } catch {
    return NextResponse.json(
      { success: false, error: "No autorizado. Inicia sesión nuevamente." },
      { status: 401 }
    );
  }

  try {
    const formData = await request.formData();
    const file = formData.get("file");
    const kind = String(formData.get("kind") || "photo").replace(/[^a-z0-9_-]/gi, "");

    if (!(file instanceof File)) {
      return NextResponse.json(
        { success: false, error: "No se recibió ninguna imagen." },
        { status: 400 }
      );
    }

    if (!ALLOWED_MIME.has(file.type)) {
      return NextResponse.json(
        { success: false, error: "Formato no permitido. Usa JPG, PNG, WebP o AVIF." },
        { status: 400 }
      );
    }

    if (file.size > MAX_UPLOAD_BYTES) {
      return NextResponse.json(
        { success: false, error: "La imagen excede el límite máximo de 5 MB." },
        { status: 400 }
      );
    }

    const admin = await ensurePublicBucket();

    const ext =
      file.type === "image/webp"
        ? "webp"
        : file.type === "image/png"
        ? "png"
        : file.type === "image/avif"
        ? "avif"
        : "jpg";

    const randomId = crypto.randomBytes(6).toString("hex");
    const filePath = `repairs/${Date.now()}-${kind}-${randomId}.${ext}`;
    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    const { error: uploadErr } = await admin.storage
      .from(BUCKET_NAME)
      .upload(filePath, buffer, {
        contentType: file.type,
        cacheControl: "31536000", // 1 year immutable CDN cache
        upsert: false,
      });

    if (uploadErr) {
      console.error("Supabase Storage upload error:", uploadErr);
      return NextResponse.json(
        { success: false, error: `Error subiendo imagen: ${uploadErr.message}` },
        { status: 500 }
      );
    }

    const { data: publicData } = admin.storage.from(BUCKET_NAME).getPublicUrl(filePath);

    return NextResponse.json({
      success: true,
      url: publicData.publicUrl,
      path: filePath,
      size: file.size,
    });
  } catch (err) {
    console.error("Upload route error:", err);
    return NextResponse.json(
      {
        success: false,
        error: err instanceof Error ? err.message : "Error inesperado al subir la imagen.",
      },
      { status: 500 }
    );
  }
}
