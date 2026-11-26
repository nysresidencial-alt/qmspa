import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Quality Maule SpA | Taller Automotriz, Desabolladura y Pintura en Talca",
  description:
    "Taller automotriz integral en Talca: desabolladura y pintura al horno presurizado, mecánica general, mantención por pauta y pulido cerámico en 9 Norte.",
  keywords: [
    "taller mecanico talca",
    "desabolladura y pintura talca",
    "pintura al horno talca",
    "quality maule",
    "qm spa",
    "mantencion por pauta talca",
    "9 norte talca",
  ],
  openGraph: {
    title: "Quality Maule SpA · Taller Automotriz de Precisión en Talca",
    description:
      "Desabolladura, pintura al horno presurizado y mecánica integral en calle 9 Norte, Talca.",
    locale: "es_CL",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="es" className="h-full antialiased dark">
      <body className="min-h-full flex flex-col bg-[#090b0e] text-[#f3f4f6]">
        {children}
      </body>
    </html>
  );
}
