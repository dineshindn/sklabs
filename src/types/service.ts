import type { FaqItem, SeoMeta } from './common';

export type PillarId = 'engineering' | 'ai' | 'security' | 'academy';

export interface Capability {
  title: string;
  description: string;
}

export interface CapabilityGroup {
  title: string;
  items: Capability[];
}

export interface Service {
  id: PillarId;
  slug: string;
  number: string;
  /** Service name used in headings, navigation and structured data. */
  name: string;
  /** Pillar verb pair, e.g. "Create & Engineer". */
  pillar: string;
  /** Branded experience name, e.g. "Software Engineering Workspace". */
  experience: string;
  tagline: string;
  positioning: string;
  headline: string;
  lead: string;
  /** Self-contained definition, written to answer "what is this?" on its own. */
  definition: { question: string; answer: string };
  groups: CapabilityGroup[];
  supporting?: { title: string; items: string[] };
  outcomes: string[];
  cta: string;
  faqs: FaqItem[];
  seo: SeoMeta;
}
