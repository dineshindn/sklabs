import { companyFaqs } from '@/content/faqs';
import { pageSeo } from '@/content/seoContent';
import { ContactSection } from '@/sections/contact/ContactSection';
import { FaqSection } from '@/sections/faq/FaqSection';
import { breadcrumbSchema, faqSchema } from '@/seo/schemas';
import { SEO } from '@/seo/SEO';

const crumbs = [
  { label: 'Home', to: '/' },
  { label: 'Contact', to: '/contact' },
];

export default function Contact() {
  return (
    <>
      <SEO {...pageSeo.contact} path="/contact" schemas={[breadcrumbSchema(crumbs), faqSchema(companyFaqs)]} />
      <ContactSection crumbs={crumbs} />
      <FaqSection title="Before you write" items={companyFaqs} />
    </>
  );
}
