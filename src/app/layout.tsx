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
  title: "Quality Maule SpA | QM Mecánica Automotriz, Desabolladura y Pintura en Talca",
  description:
    "Taller automotriz integral en Talca: mecánica general, mantenimiento por pauta, desabolladura, pintura al horno presurizado y pulido cerámico en calle 9 Norte.",
  keywords: [
    "taller mecanico talca",
    "qm spa",
    "quality maule",
    "mecanica automotriz talca",
    "desabolladura y pintura talca",
    "pintura al horno talca",
    "9 norte talca",
  ],
  icons: {
    icon: "/logo-qm.png",
  },
  openGraph: {
    title: "Quality Maule SpA · Taller Mecánico y Pintura en Talca",
    description:
      "Mecánica integral, desabolladura y pintura al horno presurizado en calle 9 Norte, Talca.",
    locale: "es_CL",
    type: "website",
    images: ["/logo-qm.png"],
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
