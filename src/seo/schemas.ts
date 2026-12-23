import { business, siteConfig } from '@/content/siteConfig';
import { servicePath, services } from '@/content/services';
import type { FaqItem } from '@/types/common';
import type { Article } from '@/types/insight';
import type { Crumb, JsonLd } from '@/types/seo';
import type { Service } from '@/types/service';

/** Undefined until the site origin is configured; JSON.stringify then drops the key. */
const absolute = (path: string) => (siteConfig.url ? `${siteConfig.url}${path}` : undefined);

const ORGANIZATION = { '@id': `${siteConfig.url}/#organization` };

/** Unverified details stay out: every business fact comes from siteConfig. */
export function organizationSchema(): JsonLd {
  const { address, email, phone, social, serviceAreas } = business;
  return {
    // A postal address is what makes the local business type meaningful.
    '@type': address ? ['Organization', 'ProfessionalService'] : 'Organization',
    ...ORGANIZATION,
    name: siteConfig.name,
    alternateName: siteConfig.legalNote,
    slogan: siteConfig.tagline,
    description: siteConfig.description,
    url: absolute('/'),
    logo: absolute(siteConfig.logo),
    image: absolute(siteConfig.ogImage),
    email: email ?? undefined,
    telephone: phone ?? undefined,
    address: address
      ? {
          '@type': 'PostalAddress',
          streetAddress: address.street,
          addressLocality: address.city,
          addressRegion: address.region,
          postalCode: address.postalCode,
          addressCountry: address.country,
        }
      : undefined,
    areaServed: serviceAreas.length ? serviceAreas : undefined,
    sameAs: social.length ? social.map((profile) => profile.url) : undefined,
    knowsAbout: services.map((service) => service.name),
  };
}

export const websiteSchema = (): JsonLd => ({
  '@type': 'WebSite',
  '@id': `${siteConfig.url}/#website`,
  name: siteConfig.name,
  url: absolute('/'),
  inLanguage: siteConfig.language,
  publisher: ORGANIZATION,
});

export const serviceSchema = (service: Service): JsonLd => ({
  '@type': 'Service',
  '@id': `${siteConfig.url}${servicePath(service)}#service`,
  name: service.name,
  serviceType: service.name,
  description: service.definition.answer,
  url: absolute(servicePath(service)),
  provider: ORGANIZATION,
  hasOfferCatalog: {
    '@type': 'OfferCatalog',
    name: `${service.name} capabilities`,
    itemListElement: service.groups.flatMap((group) =>
      group.items.map((item) => ({
        '@type': 'Offer',
        itemOffered: { '@type': 'Service', name: item.title, description: item.description },
      })),
    ),
  },
});

export const breadcrumbSchema = (crumbs: Crumb[]): JsonLd => ({
  '@type': 'BreadcrumbList',
  itemListElement: crumbs.map((crumb, index) => ({
    '@type': 'ListItem',
    position: index + 1,
    name: crumb.label,
    item: absolute(crumb.to),
  })),
});

/** Pass only questions that are visible on the same page. */
export const faqSchema = (faqs: FaqItem[]): JsonLd => ({
  '@type': 'FAQPage',
  mainEntity: faqs.map((faq) => ({
    '@type': 'Question',
    name: faq.question,
    acceptedAnswer: { '@type': 'Answer', text: faq.answer },
  })),
});

export const articleSchema = (article: Article): JsonLd => ({
  '@type': 'Article',
  headline: article.title,
  description: article.summary,
  author: { '@type': 'Person', name: article.author },
  datePublished: article.publishedAt,
  dateModified: article.updatedAt ?? article.publishedAt,
  url: absolute(`/insights/${article.slug}`),
  publisher: ORGANIZATION,
});
