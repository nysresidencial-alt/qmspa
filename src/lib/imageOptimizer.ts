export interface OptimizedImageResult {
  file: File;
  previewUrl: string;
  originalSize: number;
  optimizedSize: number;
  width: number;
  height: number;
  format: "webp" | "jpeg";
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

/**
 * Optimizes an image picked from mobile/desktop before uploading:
 * - Caps largest dimension to maxDimension (default 1400px, ideal for 4:3 retina cards)
 * - Encodes to WebP (quality 0.82) with automatic JPEG fallback
 * - Typically shrinks 5-10 MB phone photos down to ~100-200 KB
 */
export async function optimizeImageFile(
  file: File,
  maxDimension = 1400,
  quality = 0.82
): Promise<OptimizedImageResult> {
  const originalSize = file.size;

  const bitmapOrImg = await loadImageElement(file);
  const srcW = bitmapOrImg.naturalWidth || bitmapOrImg.width;
  const srcH = bitmapOrImg.naturalHeight || bitmapOrImg.height;

  let targetW = srcW;
  let targetH = srcH;
  if (srcW > maxDimension || srcH > maxDimension) {
    if (srcW >= srcH) {
      targetW = maxDimension;
      targetH = Math.round((srcH * maxDimension) / srcW);
    } else {
      targetH = maxDimension;
      targetW = Math.round((srcW * maxDimension) / srcH);
    }
  }

  const canvas = document.createElement("canvas");
  canvas.width = targetW;
  canvas.height = targetH;

  const ctx = canvas.getContext("2d");
  if (!ctx) {
    throw new Error("No se pudo inicializar el procesador de imágenes.");
  }

  // Smooth high-quality downscaling
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(bitmapOrImg, 0, 0, targetW, targetH);

  // Try WebP first; fallback to JPEG if browser lacks WebP encoding
  let blob = await canvasToBlob(canvas, "image/webp", quality);
  let format: "webp" | "jpeg" = "webp";

  if (!blob || blob.type !== "image/webp") {
    blob = await canvasToBlob(canvas, "image/jpeg", quality);
    format = "jpeg";
  }

  if (!blob) {
    throw new Error("No se pudo optimizar la imagen seleccionada.");
  }

  const baseName = file.name.replace(/\.[^.]+$/, "").replace(/[^a-zA-Z0-9_-]/g, "_");
  const optimizedFile = new File([blob], `${baseName}.${format}`, {
    type: format === "webp" ? "image/webp" : "image/jpeg",
    lastModified: Date.now(),
  });

  const previewUrl = URL.createObjectURL(optimizedFile);

  return {
    file: optimizedFile,
    previewUrl,
    originalSize,
    optimizedSize: optimizedFile.size,
    width: targetW,
    height: targetH,
    format,
  };
}

function loadImageElement(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error("El archivo seleccionado no es una imagen válida."));
    };
    img.src = objectUrl;
  });
}

function canvasToBlob(
  canvas: HTMLCanvasElement,
  mimeType: string,
  quality: number
): Promise<Blob | null> {
  return new Promise((resolve) => {
    canvas.toBlob((b) => resolve(b), mimeType, quality);
  });
}
