import type { Metadata } from "next";
import { Plus_Jakarta_Sans, JetBrains_Mono } from "next/font/google";
import "./globals.css";

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-sans",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-mono",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://qmspa.cl"),
  title: {
    default: "Quality Maule SpA | Taller Mecánico, Desabolladura y Pintura en Talca",
    template: "%s | Quality Maule SpA",
  },
  description:
    "Taller automotriz en Talca (Calle 9 Norte 1040). Mecánica integral, scanner OBD-II, mantención por pauta OEM, frenos, desabolladura y pintura al horno 60°C.",
  keywords: [
    "taller mecánico talca",
    "taller automotriz talca",
    "desabolladura y pintura talca",
    "pintura al horno talca",
    "mantención automotriz talca",
    "cambio de aceite talca",
    "scanner automotriz talca",
    "diagnóstico computarizado talca",
    "frenos y suspensión talca",
    "pre revisión técnica talca",
    "cancha de estiraje talca",
    "pulido cerámico talca",
    "taller multimarca talca",
    "flotas automotrices talca",
    "quality maule",
    "qm spa",
    "calle 9 norte 1040 talca",
    "taller automotriz región del maule",
  ],
  alternates: {
    canonical: "/",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      { url: "/icons/qm-icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icons/qm-icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    shortcut: "/favicon.ico",
    apple: [{ url: "/icons/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
  },
  openGraph: {
    title: "Quality Maule SpA · Taller Mecánico, Desabolladura y Pintura en Talca",
    description:
      "Mecánica integral, scanner OBD-II, mantención por pauta OEM, desabolladura y pintura al horno presurizado 60°C en Calle 9 Norte 1040, Talca.",
    url: "https://qmspa.cl",
    siteName: "Quality Maule SpA",
    locale: "es_CL",
    type: "website",
    images: [
      {
        url: "/local-qm-hero.jpg",
        width: 1280,
        height: 720,
        alt: "Fachada del taller automotriz Quality Maule SpA en Calle 9 Norte 1040, Talca",
      },
      {
        url: "/logo-qm.png",
        width: 1024,
        height: 491,
        alt: "Logo Quality Maule SpA",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Quality Maule SpA | Taller Mecánico, Desabolladura y Pintura en Talca",
    description:
      "Taller automotriz en Calle 9 Norte 1040, Talca. Mecánica, scanner, mantención por pauta, desabolladura y pintura al horno 60°C.",
    images: ["/local-qm-hero.jpg"],
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="es"
      className={`${plusJakarta.variable} ${jetbrainsMono.variable} h-full antialiased scroll-smooth`}
      suppressHydrationWarning
    >
      <head>
        <script
          id="theme-initializer"
          dangerouslySetInnerHTML={{
            __html: `
              try {
                var theme = localStorage.getItem('qm-theme');
                if (theme === 'dark') {
                  document.documentElement.classList.add('dark');
                } else {
                  document.documentElement.classList.remove('dark');
                }
              } catch (e) {}
            `,
          }}
        />
      </head>
      <body className="min-h-full flex flex-col font-sans bg-white dark:bg-[#090d12] text-[#0f172a] dark:text-[#f8fafc] transition-colors">
        {children}
      </body>
    </html>
  );
}
