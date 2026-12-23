import { Link } from 'react-router';
import { CtaBand } from '@/components/common/CtaBand';
import { FaqList } from '@/components/common/FaqList';
import { PageHero } from '@/components/layout/PageHero';
import { faqGroups } from '@/content/faqs';
import { articles } from '@/content/insights';
import { pageSeo } from '@/content/seoContent';
import { Formation } from '@/galaxy/anchors';
import { breadcrumbSchema, faqSchema } from '@/seo/schemas';
import { SEO } from '@/seo/SEO';

const crumbs = [
  { label: 'Home', to: '/' },
  { label: 'Insights', to: '/insights' },
];

export default function Insights() {
  return (
    <>
      <SEO
        {...pageSeo.insights}
        path="/insights"
        schemas={[breadcrumbSchema(crumbs), faqSchema(faqGroups.flatMap((group) => group.items))]}
      />
      <PageHero
        crumbs={crumbs}
        title="Clear answers, before the jargon."
        lead="Straightforward answers to the questions organisations ask about software, AI, security and skills."
        visual={<Formation shape="brain" colors="ice" scale={0.95} className="absolute inset-0" />}
      />
      {articles.length > 0 && (
        <section aria-labelledby="articles-title" className="section-pad">
          <div className="shell">
            <h2 id="articles-title" className="font-display text-title text-text">
              Articles
            </h2>
            <ul className="mt-10 divide-y divide-edge border-y border-edge">
              {articles.map((article) => (
                <li key={article.slug}>
                  <Link to={`/insights/${article.slug}`} className="group block py-8">
                    <h3 className="font-title text-2xl text-text group-hover:text-brand-soft">{article.title}</h3>
                    <p className="mt-2 max-w-[68ch] text-text-soft">{article.summary}</p>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}
      <div className="section-pad">
        <div className="shell grid gap-16 lg:gap-24">
          {faqGroups.map((group) => (
            <section key={group.title} className="grid gap-6 lg:grid-cols-[1fr_1.9fr] lg:gap-20">
              <h2 className="font-display text-heading text-text">{group.title}</h2>
              <FaqList items={group.items} />
            </section>
          ))}
        </div>
      </div>
      <CtaBand />
    </>
  );
}
