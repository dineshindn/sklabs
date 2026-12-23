import { siteConfig } from '@/content/siteConfig';
import type { PageSeo } from '@/types/seo';
import { organizationSchema, websiteSchema } from './schemas';

interface HeadTag {
  tag: 'title' | 'meta' | 'link' | 'script';
  attrs: Record<string, string>;
  text?: string;
}

/** Every head tag for a page. Used by both the prerenderer and client navigation. */
export function buildHead({ title, description, path, type = 'website', noindex, schemas = [] }: PageSeo): HeadTag[] {
  const url = siteConfig.url && `${siteConfig.url}${path}`;
  const image = siteConfig.url && `${siteConfig.url}${siteConfig.ogImage}`;
  const meta = (key: 'name' | 'property', value: string, content: string): HeadTag[] =>
    content ? [{ tag: 'meta', attrs: { [key]: value, content } }] : [];

  return [
    { tag: 'title', attrs: {}, text: title },
    ...meta('name', 'description', description),
    ...meta('name', 'robots', noindex ? 'noindex, follow' : 'index, follow, max-image-preview:large'),
    ...(url && !noindex ? [{ tag: 'link' as const, attrs: { rel: 'canonical', href: url } }] : []),
    ...meta('property', 'og:site_name', siteConfig.name),
    ...meta('property', 'og:type', type),
    ...meta('property', 'og:title', title),
    ...meta('property', 'og:description', description),
    ...meta('property', 'og:url', url),
    ...meta('property', 'og:image', image),
    ...meta('property', 'og:image:alt', image && 'SK Labs. Build what’s next. Transform what matters.'),
    ...meta('name', 'twitter:card', 'summary_large_image'),
    ...meta('name', 'twitter:title', title),
    ...meta('name', 'twitter:description', description),
    ...meta('name', 'twitter:image', image),
    ...meta('name', 'google-site-verification', siteConfig.verification.google),
    ...meta('name', 'msvalidate.01', siteConfig.verification.bing),
    {
      tag: 'script',
      attrs: { type: 'application/ld+json' },
      text: JSON.stringify({ '@context': 'https://schema.org', '@graph': [organizationSchema(), websiteSchema(), ...schemas] }),
    },
  ];
}

const escapeHtml = (value: string) =>
  value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export const renderHead = (seo: PageSeo) =>
  buildHead(seo)
    .map(({ tag, attrs, text }) => {
      const attributes = Object.entries({ ...attrs, 'data-head': '' })
        .map(([key, value]) => ` ${key}="${escapeHtml(value)}"`)
        .join('');
      if (tag === 'meta' || tag === 'link') return `<${tag}${attributes} />`;
      const body = tag === 'script' ? (text ?? '').replace(/</g, '\\u003c') : escapeHtml(text ?? '');
      return `<${tag}${attributes}>${body}</${tag}>`;
    })
    .join('\n    ');

/** Replace the managed head tags after a client-side navigation. */
export function applyHead(seo: PageSeo) {
  document.head.querySelectorAll('[data-head]').forEach((element) => element.remove());
  for (const { tag, attrs, text } of buildHead(seo)) {
    const element = document.createElement(tag);
    Object.entries({ ...attrs, 'data-head': '' }).forEach(([key, value]) => element.setAttribute(key, value));
    if (text) element.textContent = text;
    document.head.append(element);
  }
}
