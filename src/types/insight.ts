import type { SeoMeta } from './common';

/** One article. Add entries to content/insights.ts to publish them. */
export interface Article {
  slug: string;
  title: string;
  summary: string;
  author: string;
  /** ISO dates. */
  publishedAt: string;
  updatedAt?: string;
  sections: { heading: string; paragraphs: string[] }[];
  seo: SeoMeta;
}

/** Verified proof only. Nothing renders while the lists in content/proof.ts are empty. */
export interface ClientStory {
  client: string;
  industry: string;
  challenge: string;
  approach: string;
  outcome: string;
}

export interface Testimonial {
  quote: string;
  name: string;
  role: string;
  company: string;
}
