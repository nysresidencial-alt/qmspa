"use client";

import { useState, useEffect } from "react";
import { Upload, Loader2, RotateCcw, Wrench, Flame, Check, Sparkles } from "lucide-react";
import {
  DEFAULT_MECANICA_CARDS,
  DEFAULT_CARROCERIA_CARDS,
  type ShowcaseServiceCard,
} from "@/lib/showcaseDefaults";
import {
  getShowcaseCardImages,
  updateShowcaseCardImage,
  resetShowcaseCardImage,
} from "@/app/actions/showcase";
import { optimizeImageFile, formatBytes } from "@/lib/imageOptimizer";

export function AdminSectionPhotosManager() {
  const [customImages, setCustomImages] = useState<Record<string, string>>({});
  const [isLoading, setIsLoading] = useState(true);
  const [busyCardId, setBusyCardId] = useState<string | null>(null);
  const [cardFeedback, setCardFeedback] = useState<Record<string, string>>({});
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const loadImages = async () => {
    setIsLoading(true);
    const res = await getShowcaseCardImages();
    if (res.success) {
      setCustomImages(res.data);
    }
    setIsLoading(false);
  };

  useEffect(() => {
    loadImages();
  }, []);

  const handleUploadCardPhoto = async (card: ShowcaseServiceCard, file: File | undefined) => {
    if (!file) return;
    setErrorMsg(null);
    if (!file.type.startsWith("image/")) {
      setErrorMsg("Selecciona un archivo de imagen válido (JPG, PNG, WebP).");
      return;
    }

    setBusyCardId(card.id);
    try {
      // Optimize for wide horizontal accordion cards (1600px WebP @ 84%)
      const optimized = await optimizeImageFile(file, 1600, 0.84);

      const fd = new FormData();
      fd.append("file", optimized.file);
      fd.append("kind", `service-${card.id}`);

      const uploadRes = await fetch("/api/admin/upload", {
        method: "POST",
        body: fd,
      });
      const uploadJson = await uploadRes.json();
      URL.revokeObjectURL(optimized.previewUrl);

      if (!uploadRes.ok || !uploadJson.success || !uploadJson.url) {
        throw new Error(uploadJson.error || "Error subiendo la imagen.");
      }

      const saveRes = await updateShowcaseCardImage(card.id, uploadJson.url);
      if (!saveRes.success) {
        throw new Error(saveRes.error || "No se pudo guardar en base de datos.");
      }

      setCustomImages((prev) => ({ ...prev, [card.id]: uploadJson.url }));
      setCardFeedback((prev) => ({
        ...prev,
        [card.id]: `${formatBytes(optimized.originalSize)} → ${formatBytes(
          optimized.optimizedSize
        )} (${optimized.format.toUpperCase()})`,
      }));
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Error actualizando la imagen.");
    } finally {
      setBusyCardId(null);
    }
  };

  const handleResetCard = async (card: ShowcaseServiceCard) => {
    if (!confirm(`¿Restaurar la foto original de "${card.title}"?`)) return;
    setBusyCardId(card.id);
    const res = await resetShowcaseCardImage(card.id);
    if (res.success) {
      setCustomImages((prev) => {
        const next = { ...prev };
        delete next[card.id];
        return next;
      });
      setCardFeedback((prev) => {
        const next = { ...prev };
        delete next[card.id];
        return next;
      });
    }
    setBusyCardId(null);
  };

  const renderGroup = (
    heading: string,
    subtitle: string,
    Icon: typeof Wrench,
    cards: ShowcaseServiceCard[]
  ) => (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-[#009fe3]/10 text-[#009fe3] flex items-center justify-center shrink-0">
          <Icon className="w-5 h-5" />
        </div>
        <div>
          <h3 className="text-lg font-black text-[#0f172a] dark:text-white leading-tight">
            {heading}
          </h3>
          <p className="text-xs text-[#64748b] dark:text-[#94a3b8]">{subtitle}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {cards.map((card) => {
          const isCustom = Boolean(customImages[card.id]);
          const currentUrl = customImages[card.id] || card.image;
          const isBusy = busyCardId === card.id;
          const feedback = cardFeedback[card.id];

          return (
            <div
              key={card.id}
              className="rounded-[20px] bg-[#f8fafc] dark:bg-[#101620] border border-[#e2e8f0] dark:border-[#1e293b] p-3.5 flex flex-col justify-between gap-3 shadow-sm"
            >
              <div>
                <div className="relative aspect-[4/3] rounded-[14px] overflow-hidden bg-slate-200 dark:bg-slate-900 mb-3">
                  {isLoading ? (
                    <div className="absolute inset-0 skeleton-shimmer" />
                  ) : (
                    <img
                      src={currentUrl}
                      alt={card.title}
                      className="w-full h-full object-cover"
                    />
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-black/25 pointer-events-none" />
                  <span className="absolute top-2 left-2 text-[10px] font-black px-2 py-0.5 rounded bg-black/65 text-white">
                    {card.num}
                  </span>
                  {isCustom && (
                    <span className="absolute top-2 right-2 text-[9px] font-black uppercase px-2 py-0.5 rounded bg-emerald-500 text-white shadow">
                      Foto Real QM
                    </span>
                  )}
                  {isBusy && (
                    <div className="absolute inset-0 bg-black/65 backdrop-blur-xs flex flex-col items-center justify-center gap-1.5 text-white text-xs font-bold">
                      <Loader2 className="w-5 h-5 animate-spin text-[#38bdf8]" />
                      <span>Optimizando y subiendo...</span>
                    </div>
                  )}
                </div>

                <h4 className="text-xs font-black text-[#0f172a] dark:text-white leading-snug line-clamp-2">
                  {card.title}
                </h4>

                {feedback && (
                  <p className="mt-1.5 text-[10px] font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                    <Check className="w-3 h-3 shrink-0" />
                    <span className="truncate">{feedback}</span>
                  </p>
                )}
              </div>

              <div className="flex items-center gap-2 pt-2 border-t border-slate-200 dark:border-slate-800">
                <label className="flex-1 cursor-pointer h-9 px-3 rounded-full bg-[#009fe3] hover:bg-[#0088c6] text-white text-[11px] font-bold flex items-center justify-center gap-1.5 transition-colors shadow-sm shadow-[#009fe3]/25">
                  <Upload className="w-3.5 h-3.5" />
                  <span>{isCustom ? "Cambiar foto" : "Subir foto"}</span>
                  <input
                    type="file"
                    accept="image/*"
                    disabled={isBusy}
                    className="sr-only"
                    onChange={(e) => {
                      handleUploadCardPhoto(card, e.target.files?.[0]);
                      e.target.value = "";
                    }}
                  />
                </label>

                {isCustom && (
                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => handleResetCard(card)}
                    title="Restaurar imagen original"
                    className="w-9 h-9 rounded-full bg-white dark:bg-[#161e2c] border border-slate-200 dark:border-slate-700 text-slate-500 hover:text-amber-500 hover:border-amber-400 flex items-center justify-center transition-colors shrink-0 disabled:opacity-50"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );

  return (
    <div className="space-y-10">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl bg-[#009fe3]/5 border border-[#009fe3]/20 p-4">
        <div className="flex items-start gap-2.5 text-xs text-[#334155] dark:text-[#cbd5e1]">
          <Sparkles className="w-4 h-4 text-[#009fe3] shrink-0 mt-0.5" />
          <span>
            Cada foto que subas desde tu celular o PC se comprime automáticamente a{" "}
            <strong className="text-[#0f172a] dark:text-white">WebP optimizado</strong>, se sube a Supabase Storage y reemplaza la imagen anterior sin dejar archivos basura.
          </span>
        </div>
      </div>

      {errorMsg && (
        <div className="p-3.5 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-300 text-xs font-semibold">
          {errorMsg}
        </div>
      )}

      {renderGroup(
        "Mecánica & Mantenimiento (4 tarjetas)",
        "Imágenes del acordeón horizontal en la pestaña Mecánica & Mantenimiento.",
        Wrench,
        DEFAULT_MECANICA_CARDS
      )}

      <div className="border-t border-[#e2e8f0] dark:border-[#1e293b] pt-8">
        {renderGroup(
          "Desabolladura & Pintura al Horno (4 tarjetas)",
          "Imágenes del acordeón horizontal en la pestaña Desabolladura & Pintura al Horno.",
          Flame,
          DEFAULT_CARROCERIA_CARDS
        )}
      </div>
    </div>
  );
}
