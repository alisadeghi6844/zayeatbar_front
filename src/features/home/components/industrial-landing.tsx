import {
  BlogPostsSection,
  CategorySection,
  CtaSection,
  FeaturesSection,
  HeroSection,
  HowItWorksSection,
  ListingsSection,
  ScrapPricesSection,
  TrustSection,
} from '@/features/home/components/landing';

export function IndustrialLanding() {
  return (
    <div className="min-h-screen">
      <HeroSection />
      <CategorySection />
      <ListingsSection />
      <ScrapPricesSection />
      <BlogPostsSection />
      <HowItWorksSection />
      <TrustSection />
      <FeaturesSection />
      <CtaSection />
    </div>
  );
}
