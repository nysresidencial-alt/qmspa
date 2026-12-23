import { Suspense } from "react";
import { Navbar } from "@/components/Navbar";
import { Hero } from "@/components/Hero";
import { ServicesSection } from "@/components/ServicesSection";
import { RecentRepairsSection } from "@/components/RecentRepairsSection";
import { ReviewsSection } from "@/components/ReviewsSection";
import { BookingSection } from "@/components/BookingSection";
import { FaqSection, FAQ_ITEMS } from "@/components/FaqSection";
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
        "Taller automotriz integral en Talca, Región del Maule. Especialistas en mecánica general, mantenimiento por pauta OEM, diagnóstico computarizado por scanner OBD-II, pre-revisión técnica, desabolladura en cancha de estiraje, pintura en cabina presurizada al horno 60°C con tintometría OEM y pulido cerámico.",
      url: "https://qmspa.cl",
      logo: "https://qmspa.cl/logo-qm.png",
      image: [
        "https://qmspa.cl/local-qm-hero.jpg",
        "https://qmspa.cl/logo-qm.png",
      ],
      telephone: "+56963936698",
      email: "contacto@qmspa.cl",
      priceRange: "$$",
      hasMap: "https://maps.google.com/?q=9+Norte+1040+Talca",
      address: {
        "@type": "PostalAddress",
        streetAddress: "Calle 9 Norte 1040",
        addressLocality: "Talca",
        addressRegion: "Región del Maule",
        addressCountry: "CL",
      },
      contactPoint: {
        "@type": "ContactPoint",
        telephone: "+56963936698",
        contactType: "customer service",
        areaServed: "CL",
        availableLanguage: "Spanish",
      },
      areaServed: [
        { "@type": "City", name: "Talca" },
        { "@type": "AdministrativeArea", name: "Región del Maule" },
      ],
      aggregateRating: {
        "@type": "AggregateRating",
        ratingValue: "4.4",
        reviewCount: "21",
        bestRating: "5",
        worstRating: "1",
      },
      openingHoursSpecification: [
        {
          "@type": "OpeningHoursSpecification",
          dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
          opens: "08:30",
          closes: "18:15",
        },
      ],
      sameAs: [
        "https://www.instagram.com/qm_mecanicadyp/",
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
              name: "Mecánica General y Diagnóstico por Scanner OBD-II",
              description:
                "Diagnóstico electrónico multimarca, frenos, suspensión, tren delantero, kit de distribución y embrague en Talca.",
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
              name: "Pre-Revisión Técnica y Atención a Flotas",
              description:
                "Inspección completa de frenos, gases, luces y suspensión previa a revisión técnica, además de mantención de flotas corporativas.",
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
      "@type": "WebPage",
      "@id": "https://qmspa.cl/#webpage",
      url: "https://qmspa.cl",
      name: "Quality Maule SpA | Taller Mecánico, Desabolladura y Pintura en Talca",
      isPartOf: { "@id": "https://qmspa.cl/#website" },
      about: { "@id": "https://qmspa.cl/#automotive-workshop" },
      inLanguage: "es-CL",
    },
    {
      "@type": "FAQPage",
      "@id": "https://qmspa.cl/#faq",
      mainEntity: FAQ_ITEMS.map((item) => ({
        "@type": "Question",
        name: item.question,
        acceptedAnswer: {
          "@type": "Answer",
          text: item.answer,
        },
      })),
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
        <FaqSection />
        <LocationSection />
      </main>
      <Footer />
      <FloatingWhatsApp />
    </div>
  );
}
