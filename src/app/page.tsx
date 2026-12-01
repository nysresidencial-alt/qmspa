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

export default function Home() {
  return (
    <div className="flex flex-col min-h-screen">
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
