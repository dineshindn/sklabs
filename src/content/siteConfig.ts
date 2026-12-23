/**
 * Single source of truth for company facts.
 *
 * Anything null or empty is unverified and is left out of the page AND the
 * structured data. Fill a value in only once it is confirmed, and use exactly
 * the same details on Google Business Profile and other directories.
 */
interface BusinessProfile {
  email: string | null;
  phone: string | null;
  address: {
    street: string;
    city: string;
    region: string;
    postalCode: string;
    /** ISO 3166-1 alpha-2, e.g. "IN". */
    country: string;
  } | null;
  /** Regions or countries served, e.g. ["India"]. */
  serviceAreas: string[];
  /** Full profile URLs owned by SK Labs. */
  social: { label: string; url: string }[];
}

export const business: BusinessProfile = {
  email: null,
  phone: null,
  address: null,
  serviceAreas: [],
  social: [],
};

export const siteConfig = {
  name: 'SK Labs',
  legalNote: 'Skills & Knowledge Labs',
  tagline: 'Next Gen Business Transformation.',
  footerDescription: 'Engineering intelligent solutions, enabling organisations and elevating people.',
  description:
    'SK Labs (Skills & Knowledge Labs) is a business transformation partner that connects software engineering, enterprise AI transformation, cyber security and future-ready skills.',
  language: 'en',
  /** Origin without trailing slash; empty until VITE_SITE_URL is set. */
  url: (import.meta.env.VITE_SITE_URL ?? '').replace(/\/$/, ''),
  ogImage: '/assets/og-image.png',
  logo: '/assets/logo.png',
  verification: {
    google: import.meta.env.VITE_GOOGLE_SITE_VERIFICATION ?? '',
    bing: import.meta.env.VITE_BING_SITE_VERIFICATION ?? '',
  },
} as const;
