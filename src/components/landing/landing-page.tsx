import { Suspense } from "react";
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
import { listPublicVendorPackageCategories } from "@/server/services/vendor-package.service";

async function CategoriesWithPackages() {
  const packageCategories = await listPublicVendorPackageCategories();
  return <CategoriesSection packageCategories={packageCategories} />;
}

export default function LandingPage() {
  return (
    <SiteLayout activeHref="/">
      <main className="landing-page overflow-clip bg-canvas text-[#191c1e]">
        <HeroSection />
        <Suspense fallback={null}>
          <CategoriesWithPackages />
        </Suspense>
        <HowItWorksSection />
        <BenefitsSection />
        <PackagesSection />
        <TestimonialsSection />
        <FinalCtaSection />
      </main>
    </SiteLayout>
  );
}
