import {
  BenefitsSection,
  CategoriesSection,
  FinalCtaSection,
  HowItWorksSection,
  PackagesSection,
} from "./sections";
import SiteLayout from "../site/site-layout";
import HeroSection from "./hero-section";
import TestimonialsSection from "./testimonials-section";

export default function LandingPage() {
  return (
    <SiteLayout activeHref="/">
      <main className="landing-page overflow-clip bg-canvas text-[#191c1e]">
        <HeroSection />
        <CategoriesSection />
        <HowItWorksSection />
        <BenefitsSection />
        <PackagesSection />
        <TestimonialsSection />
        <FinalCtaSection />
      </main>
    </SiteLayout>
  );
}
