import { PageHero } from '@/components/layout/PageHero';
import type { LegalDocument } from '@/content/legal';
import { SEO } from '@/seo/SEO';
import type { SeoMeta } from '@/types/common';

export function LegalPage({ document, seo, path }: { document: LegalDocument; seo: SeoMeta; path: string }) {
  return (
    <>
      <SEO {...seo} path={path} noindex />
      <PageHero
        crumbs={[
          { label: 'Home', to: '/' },
          { label: document.title, to: path },
        ]}
        title={document.title}
        lead={document.notice}
      />
      <div className="section-pad">
        <div className="shell grid gap-12">
          {document.sections.map((section) => (
            <section key={section.heading} className="max-w-[44rem]">
              <h2 className="font-display text-heading text-text">{section.heading}</h2>
              <p className="mt-3 text-lead text-text-soft">{section.text}</p>
            </section>
          ))}
        </div>
      </div>
    </>
  );
}
