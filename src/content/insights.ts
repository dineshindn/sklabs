import type { Article } from '@/types/insight';

/**
 * Published articles. Each entry gets a page at /insights/<slug>, metadata,
 * Article structured data and a sitemap entry on the next build.
 */
export const articles: Article[] = [];

export const getArticle = (slug: string | undefined) => articles.find((article) => article.slug === slug);
