import type { Metadata } from "next";
import Navbar from "./_components/Navbar";
import Hero from "./_components/Hero";
import Features from "./_components/Features";
import Industries from "./_components/Industries";
import WhyCounterCircle from "./_components/WhyCounterCircle";
import HowItWorks from "./_components/HowItWorks";
import NotificationShowcase from "./_components/NotificationShowcase";
import CommunitySection from "./_components/CommunitySection";
import Testimonials from "./_components/Testimonials";
import Pricing from "./_components/Pricing";
import FAQ from "./_components/FAQ";
import FinalCTA from "./_components/FinalCTA";
import Footer from "./_components/Footer";
import MotionProvider from "./_components/MotionProvider";
import JsonLd from "@/components/seo/JsonLd";
import { faqData, organizationData } from "@/components/seo/structuredData";
import { FAQS } from "./_components/faqData";
import { loadPublicStats } from "@/features/public/loadPublicStats";
import { visibleStats } from "@/features/public/stats";
import { shareTags } from "@/lib/seo";
import { SITE_DESCRIPTION, SITE_TITLE } from "@/lib/site";

export const metadata: Metadata = {
  title: { absolute: SITE_TITLE },
  description: SITE_DESCRIPTION,
  alternates: { canonical: "/" },
  ...shareTags({ title: SITE_TITLE, description: SITE_DESCRIPTION, path: "/" }),
};

export default async function LandingPage() {
  // Real counts from the API, refreshed hourly; empty (and the numbers left out) until they are big
  // enough to mean something or when the API cannot be reached.
  const stats = visibleStats(await loadPublicStats());

  return (
    <MotionProvider>
    <div className="flex flex-col min-h-screen bg-(--color-bg-page)">
      <JsonLd data={organizationData()} />
      <JsonLd data={faqData(FAQS)} />
      <Navbar />
      <main>
        <Hero />
        <Features />
        <Industries />
        <WhyCounterCircle stats={stats} />
        <HowItWorks />
        <NotificationShowcase />
        <CommunitySection />
        <Testimonials />
        <Pricing />
        <FAQ />
        <FinalCTA />
      </main>
      <Footer />
    </div>
    </MotionProvider>
  );
}
