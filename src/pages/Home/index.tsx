import { homeFaqs } from '@/content/faqs';
import { pageSeo } from '@/content/seoContent';
import { AboutSection } from '@/sections/about/AboutSection';
import { AudienceSection } from '@/sections/audience/AudienceSection';
import { BusinessStorySection } from '@/sections/business-story/BusinessStorySection';
import { ContactSection } from '@/sections/contact/ContactSection';
import { EcosystemSection } from '@/sections/ecosystem/EcosystemSection';
import { FaqSection } from '@/sections/faq/FaqSection';
import { HeroSection } from '@/sections/hero/HeroSection';
import { IndustriesSection } from '@/sections/industries/IndustriesSection';
import { PhilosophySection } from '@/sections/philosophy/PhilosophySection';
import { AcademySection } from '@/sections/services/AcademySection';
import { AiSection } from '@/sections/services/AiSection';
import { EngineeringSection } from '@/sections/services/EngineeringSection';
import { SecuritySection } from '@/sections/services/SecuritySection';
import { SmartIntakeSection } from '@/sections/smart-intake/SmartIntakeSection';
import { ApproachSection } from '@/sections/transformation/ApproachSection';
import { DimensionsSection } from '@/sections/transformation/DimensionsSection';
import { JourneySection } from '@/sections/transformation/JourneySection';
import { faqSchema } from '@/seo/schemas';
import { SEO } from '@/seo/SEO';

export default function Home() {
  return (
    <>
      <SEO {...pageSeo.home} path="/" schemas={[faqSchema(homeFaqs)]} />
      <HeroSection />
      <EcosystemSection />
      <EngineeringSection />
      <AiSection />
      <SecuritySection />
      <AcademySection />
      <SmartIntakeSection />
      <JourneySection />
      <IndustriesSection />
      <AboutSection />
      <BusinessStorySection />
      <DimensionsSection />
      <ApproachSection />
      <PhilosophySection />
      <AudienceSection />
      <FaqSection title="Questions we hear first" items={homeFaqs} showAll />
      <ContactSection />
    </>
  );
}
