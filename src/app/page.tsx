import { Suspense } from "react";
import { Navbar } from "@/components/Navbar";
import { Hero } from "@/components/Hero";
import { ServicesSection } from "@/components/ServicesSection";
import { RecentRepairsSection } from "@/components/RecentRepairsSection";
import { ReviewsSection } from "@/components/ReviewsSection";
import { BookingSection } from "@/components/BookingSection";
import { LocationSection } from "@/components/LocationSection";
import { Footer } from "@/components/Footer";
import { FloatingWhatsApp } from "@/components/FloatingWhatsApp";
import { ScrollProgressBar } from "@/components/MotionPrimitives";
import { BookingSkeleton } from "@/components/Skeletons";

const JSON_LD = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "AutoRepair",
      "@id": "https://qmspa.cl/#automotive-workshop",
      name: "Quality Maule SpA",
      alternateName: ["QM SpA", "QM Mecánica Automotriz", "Quality Maule"],
      description:
        "Taller automotriz integral en Talca, Región del Maule. Especialistas en mecánica general, mantenimiento por pauta, diagnóstico computarizado por scanner, desabolladura en cancha de estiraje, pintura en cabina presurizada al horno 60°C con tintometría OEM y pulido cerámico.",
      url: "https://qmspa.cl",
      logo: "https://qmspa.cl/logo-qm.png",
      image: [
        "https://qmspa.cl/local-qm-hero.jpg",
        "https://qmspa.cl/logo-qm.png",
      ],
      telephone: "+56963936698",
      email: "contacto@qmspa.cl",
      priceRange: "$$",
      address: {
        "@type": "PostalAddress",
        streetAddress: "Calle 9 Norte 1040",
        addressLocality: "Talca",
        addressRegion: "Región del Maule",
        addressCountry: "CL",
      },
      areaServed: [
        { "@type": "City", name: "Talca" },
        { "@type": "AdministrativeArea", name: "Región del Maule" },
      ],
      openingHoursSpecification: [
        {
          "@type": "OpeningHoursSpecification",
          dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
          opens: "08:30",
          closes: "18:00",
        },
        {
          "@type": "OpeningHoursSpecification",
          dayOfWeek: ["Saturday"],
          opens: "08:30",
          closes: "13:00",
        },
      ],
      sameAs: [
        "https://www.instagram.com/qualitymaule.spa/",
        "https://www.facebook.com/qualitymaule.spa/",
      ],
      hasOfferCatalog: {
        "@type": "OfferCatalog",
        name: "Servicios Automotrices Quality Maule SpA",
        itemListElement: [
          {
            "@type": "Offer",
            itemOffered: {
              "@type": "Service",
              name: "Mecánica General y Diagnóstico por Scanner",
              description:
                "Diagnóstico electrónico OBD-II, frenos, suspensión, tren delantero, kit de distribución y embrague.",
            },
          },
          {
            "@type": "Offer",
            itemOffered: {
              "@type": "Service",
              name: "Mantenimiento por Pauta OEM y Cambio de Aceite",
              description:
                "Mantenciones preventivas por kilometraje con lubricantes sintéticos y filtros originales.",
            },
          },
          {
            "@type": "Offer",
            itemOffered: {
              "@type": "Service",
              name: "Desabolladura y Cancha de Estiraje",
              description:
                "Reparación estructural de carrocería, cuadratura milimétrica y reparación de parachoques.",
            },
          },
          {
            "@type": "Offer",
            itemOffered: {
              "@type": "Service",
              name: "Pintura al Horno 60°C y Tintometría Computarizada",
              description:
                "Cabina de pintura presurizada al horno con igualación de color OEM y terminación espejo.",
            },
          },
          {
            "@type": "Offer",
            itemOffered: {
              "@type": "Service",
              name: "Pulido y Sellado Cerámico",
              description:
                "Corrección de barniz, restauración de brillo y protección cerámica UV.",
            },
          },
        ],
      },
    },
    {
      "@type": "WebSite",
      "@id": "https://qmspa.cl/#website",
      url: "https://qmspa.cl",
      name: "Quality Maule SpA",
      inLanguage: "es-CL",
    },
    {
      "@type": "FAQPage",
      "@id": "https://qmspa.cl/#faq",
      mainEntity: [
        {
          "@type": "Question",
          name: "¿Dónde está ubicado el taller Quality Maule SpA en Talca?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Quality Maule SpA está ubicado en Calle 9 Norte 1040 (entre 2 y 3 Oriente), Talca, Región del Maule, Chile. Cuenta con estacionamiento privado para recepción de vehículos.",
          },
        },
        {
          "@type": "Question",
          name: "¿Cuál es el horario de atención de Quality Maule SpA?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Atendemos de lunes a viernes de 08:30 a 18:00 horas y los sábados de 08:30 a 13:00 horas. Domingos cerrado.",
          },
        },
        {
          "@type": "Question",
          name: "¿Qué servicios automotrices realizan en Quality Maule SpA?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Contamos con dos divisiones especializadas: Mecánica & Mantenimiento (mantención por pauta, cambio de aceite, frenos, suspensión, scanner computarizado, pre-revisión técnica) y Desabolladura & Pintura al Horno 60°C (cancha de estiraje, tintometría OEM y pulido cerámico).",
          },
        },
        {
          "@type": "Question",
          name: "¿Cómo agendar una hora o cotizar una reparación en Quality Maule?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Puedes coordinar tu hora directamente por WhatsApp o teléfono al +56 9 6393 6698, o escribir a contacto@qmspa.cl. La evaluación técnica inicial en taller es sin compromiso.",
          },
        },
      ],
    },
  ],
};

export default function Home() {
  return (
    <div className="flex flex-col min-h-screen">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(JSON_LD) }}
      />
      <ScrollProgressBar />
      <Navbar />
      <main className="flex-1">
        <Hero />
        <ServicesSection />
        <RecentRepairsSection />
        <ReviewsSection />
        <Suspense fallback={<BookingSkeleton />}>
          <BookingSection />
        </Suspense>
        <LocationSection />
      </main>
      <Footer />
      <FloatingWhatsApp />
    </div>
  );
}
