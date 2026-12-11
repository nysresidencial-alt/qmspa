import type { Metadata, Viewport } from "next";

export const metadata: Metadata = {
  title: "QM Equipo · Panel de Colaboradores",
  description: "App interna de Quality Maule SpA para agenda de recepción y reportes gerenciales.",
  manifest: "/admin-manifest.webmanifest",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "QM Equipo",
  },
  icons: {
    icon: [
      { url: "/icons/qm-icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icons/qm-icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [{ url: "/icons/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#090d12" },
  ],
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
