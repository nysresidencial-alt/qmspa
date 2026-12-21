"use client";

import { useEffect, useState } from "react";
import { Download, Share, PlusSquare, X, Smartphone, RefreshCw } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

export function PwaInstallControl() {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isStandalone, setIsStandalone] = useState(true);
  const [isIos, setIsIos] = useState(false);
  const [showIosGuide, setShowIosGuide] = useState(false);
  const [waitingWorker, setWaitingWorker] = useState<ServiceWorker | null>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;

    // Register service worker scoped to /admin and listen for updates
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker
        .register("/sw.js", { scope: "/admin" })
        .then((registration) => {
          if (registration.waiting) {
            setWaitingWorker(registration.waiting);
          }
          registration.addEventListener("updatefound", () => {
            const newWorker = registration.installing;
            if (!newWorker) return;
            newWorker.addEventListener("statechange", () => {
              if (newWorker.state === "installed" && navigator.serviceWorker.controller) {
                setWaitingWorker(newWorker);
              }
            });
          });
        })
        .catch(() => {
          // Non-fatal in dev or restricted browsers
        });
    }

    const standalone =
      window.matchMedia("(display-mode: standalone)").matches ||
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      Boolean((window.navigator as any).standalone);
    setIsStandalone(standalone);

    const ua = window.navigator.userAgent;
    const iosDevice = /iPad|iPhone|iPod/.test(ua) && !("MSStream" in window);
    setIsIos(iosDevice);

    const handleBeforeInstall = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };

    const handleInstalled = () => {
      setIsStandalone(true);
      setDeferredPrompt(null);
    };

    window.addEventListener("beforeinstallprompt", handleBeforeInstall);
    window.addEventListener("appinstalled", handleInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", handleBeforeInstall);
      window.removeEventListener("appinstalled", handleInstalled);
    };
  }, []);

  const handleApplyUpdate = () => {
    if (!waitingWorker) return;
    waitingWorker.postMessage({ type: "SKIP_WAITING" });
    window.location.reload();
  };

  if (waitingWorker) {
    return (
      <button
        type="button"
        onClick={handleApplyUpdate}
        className="inline-flex items-center gap-1.5 h-8 sm:h-9 px-3 rounded-lg text-xs font-semibold text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 hover:bg-emerald-100 transition-colors cursor-pointer whitespace-nowrap"
        title="Hay una nueva versión de QM Equipo disponible"
      >
        <RefreshCw className="w-3.5 h-3.5" />
        <span className="hidden sm:inline">Actualizar App</span>
        <span className="sm:hidden">Actualizar</span>
      </button>
    );
  }

  if (isStandalone) return null;

  const canInstall = Boolean(deferredPrompt) || isIos;
  if (!canInstall) return null;

  const handleClick = async () => {
    if (deferredPrompt) {
      await deferredPrompt.prompt();
      const choice = await deferredPrompt.userChoice;
      if (choice.outcome === "accepted") {
        setDeferredPrompt(null);
        setIsStandalone(true);
      }
      return;
    }
    if (isIos) {
      setShowIosGuide(true);
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        className="inline-flex items-center gap-1.5 h-8 sm:h-9 px-3 rounded-lg text-xs font-semibold text-[#009fe3] dark:text-[#38bdf8] bg-[#009fe3]/10 border border-[#009fe3]/25 hover:bg-[#009fe3]/18 transition-colors cursor-pointer whitespace-nowrap"
        title="Instalar QM Equipo como app en tu celular o computador"
      >
        <Download className="w-3.5 h-3.5" />
        <span className="hidden sm:inline">Instalar App</span>
        <span className="sm:hidden">App</span>
      </button>

      <AnimatePresence>
        {showIosGuide && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setShowIosGuide(false)}
            className="fixed inset-0 z-50 bg-black/45 backdrop-blur-xs flex items-end sm:items-center justify-center p-4"
          >
            <motion.div
              initial={{ opacity: 0, y: 20, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.98 }}
              transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-sm rounded-2xl bg-[var(--surface)] border border-[var(--line)] p-5 shadow-2xl space-y-4"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-[#009fe3]/12 text-[#009fe3] flex items-center justify-center">
                    <Smartphone className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-[var(--text)]">
                      Instalar QM Equipo en iPhone
                    </h3>
                    <p className="text-[11px] text-[var(--text-2)]">
                      Accede en pantalla completa desde tu inicio
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setShowIosGuide(false)}
                  className="p-1 text-[var(--text-3)] hover:text-[var(--text)] cursor-pointer"
                  aria-label="Cerrar guía"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <ol className="space-y-2.5 text-xs text-[var(--text-2)]">
                <li className="flex items-center gap-2.5">
                  <span className="w-6 h-6 rounded-full bg-[var(--surface-2)] border border-[var(--line)] flex items-center justify-center text-[11px] font-semibold text-[var(--text)] shrink-0">
                    1
                  </span>
                  <span className="flex items-center gap-1 flex-wrap">
                    Toca el botón <Share className="w-3.5 h-3.5 text-[#009fe3] inline" />{" "}
                    <strong className="text-[var(--text)]">Compartir</strong> en Safari.
                  </span>
                </li>
                <li className="flex items-center gap-2.5">
                  <span className="w-6 h-6 rounded-full bg-[var(--surface-2)] border border-[var(--line)] flex items-center justify-center text-[11px] font-semibold text-[var(--text)] shrink-0">
                    2
                  </span>
                  <span className="flex items-center gap-1 flex-wrap">
                    Elige <PlusSquare className="w-3.5 h-3.5 text-[#009fe3] inline" />{" "}
                    <strong className="text-[var(--text)]">Añadir a pantalla de inicio</strong>.
                  </span>
                </li>
                <li className="flex items-center gap-2.5">
                  <span className="w-6 h-6 rounded-full bg-[var(--surface-2)] border border-[var(--line)] flex items-center justify-center text-[11px] font-semibold text-[var(--text)] shrink-0">
                    3
                  </span>
                  <span>
                    Confirma en <strong className="text-[var(--text)]">Añadir</strong> y abre{" "}
                    <strong className="text-[var(--text)]">QM Equipo</strong>.
                  </span>
                </li>
              </ol>

              <button
                type="button"
                onClick={() => setShowIosGuide(false)}
                className="w-full h-9 rounded-lg bg-[#009fe3] hover:bg-[#0088c6] text-white text-xs font-semibold transition-colors cursor-pointer"
              >
                Entendido
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
