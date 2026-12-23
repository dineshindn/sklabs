import type { SeoMeta } from './common';

export type JsonLd = Record<string, unknown>;

export interface PageSeo extends SeoMeta {
  /** Route path, used for canonical and Open Graph URLs. */
  path: string;
  type?: 'website' | 'article';
  noindex?: boolean;
  schemas?: JsonLd[];
}

export interface Crumb {
  label: string;
  to: string;
}
