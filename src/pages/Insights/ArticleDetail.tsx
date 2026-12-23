import { useParams } from 'react-router';
import { CtaBand } from '@/components/common/CtaBand';
import { PageHero } from '@/components/layout/PageHero';
import { getArticle } from '@/content/insights';
import { articleSchema, breadcrumbSchema } from '@/seo/schemas';
import { SEO } from '@/seo/SEO';
import NotFound from '../NotFound';

const formatDate = (iso: string) =>
  new Intl.DateTimeFormat('en-GB', { dateStyle: 'long', timeZone: 'UTC' }).format(new Date(iso));

/** Template for entries in content/insights.ts. */
export default function ArticleDetail() {
  const { slug } = useParams();
  const article = getArticle(slug);
  if (!article) return <NotFound />;

  const path = `/insights/${article.slug}`;
  const crumbs = [
    { label: 'Home', to: '/' },
    { label: 'Insights', to: '/insights' },
    { label: article.title, to: path },
  ];
  return (
    <>
      <SEO {...article.seo} path={path} type="article" schemas={[articleSchema(article), breadcrumbSchema(crumbs)]} />
      <PageHero crumbs={crumbs} title={article.title} lead={article.summary}>
        <p className="mt-6 text-text-soft">
          {article.author}, <time dateTime={article.publishedAt}>{formatDate(article.publishedAt)}</time>
        </p>
      </PageHero>
      <article className="section-pad">
        <div className="shell grid max-w-[46rem] gap-12">
          {article.sections.map((section) => (
            <section key={section.heading}>
              <h2 className="font-display text-heading text-text">{section.heading}</h2>
              {section.paragraphs.map((paragraph) => (
                <p key={paragraph} className="mt-4 text-lead text-text-soft">
                  {paragraph}
                </p>
              ))}
            </section>
          ))}
        </div>
      </article>
      <CtaBand />
    </>
  );
}
