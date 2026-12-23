import type { ReactNode } from 'react';
import { Reveal } from '@/components/animations/Reveal';
import { WordRise } from '@/components/animations/WordRise';
import { ServiceCard } from '@/components/cards/ServiceCard';
import { ButtonLink } from '@/components/common/Button';
import { CtaBand } from '@/components/common/CtaBand';
import { services } from '@/content/services';
import { RingedPlanet } from '@/galaxy/anchors';
import { FaqSection } from '@/sections/faq/FaqSection';
import { ServiceFormation } from '@/sections/services/ServiceIntro';
import type { Crumb } from '@/types/seo';
import type { Service } from '@/types/service';
import { pillarAccent } from '@/utils/constants';
import { cx } from '@/utils/helpers';
import { PageHero } from './PageHero';

interface ServiceDetailLayoutProps {
  service: Service;
  crumbs: Crumb[];
  /** The interactive piece that belongs to this service. */
  signature: ReactNode;
  /** Off when the signature already presents every capability. */
  showCapabilities: boolean;
}

/** Template for every service page. Content comes from content/services.ts. */
export function ServiceDetailLayout({ service, crumbs, signature, showCapabilities }: ServiceDetailLayoutProps) {
  const accent = pillarAccent[service.id].text;
  const enquiry = `/contact?service=${service.slug}`;
  const related = services.filter((item) => item.id !== service.id);

  return (
    <>
      <PageHero
        crumbs={crumbs}
        title={service.name}
        lead={service.lead}
        visual={
          <RingedPlanet
            world={service.id}
            colors={service.id}
            className="absolute! top-1/2 left-1/2 w-[104vw] max-w-[36rem] -translate-1/2 lg:left-[62%] lg:w-[min(108svh,64vw,60rem)] lg:max-w-none"
          />
        }
      >
        <p className={cx('font-title mt-6 text-2xl', accent)}>{service.positioning}</p>
        <ButtonLink to={enquiry} icon="forward" className="mt-9">
          {service.cta}
        </ButtonLink>
      </PageHero>

      <section aria-labelledby="definition-title" className="overflow-x-clip py-16 lg:py-24">
        <div className="shell grid items-center gap-x-16 gap-y-4 lg:grid-cols-2">
          <ServiceFormation service={service} className="h-[84vw] max-h-[28rem] lg:h-[38rem] lg:max-h-none" />
          <div className="relative">
            <Reveal effect="words">
              <h2 id="definition-title" className="font-display text-title text-white">
                <WordRise text={service.definition.question} />
              </h2>
            </Reveal>
            <Reveal delay={140}>
              <p className="mt-6 text-lead text-text-soft">{service.definition.answer}</p>
            </Reveal>
          </div>
        </div>
      </section>

      <section aria-labelledby="signature-title" className="section-pad overflow-x-clip">
        <div className="shell">
          <Reveal effect="words">
            <h2 id="signature-title" className="font-display max-w-[20ch] text-title text-white">
              <WordRise text={service.headline} />
            </h2>
          </Reveal>
          <Reveal effect="depth" className="mt-10 lg:mt-14">
            {signature}
          </Reveal>
        </div>
      </section>

      {showCapabilities && (
        <section aria-labelledby="capabilities-title" className="section-pad">
          <div className="shell">
            <h2 id="capabilities-title" className="font-display text-title text-white">
              {service.groups[0].title}
            </h2>
            <ul className="mt-12 grid gap-x-16 gap-y-10 md:grid-cols-2 xl:grid-cols-3">
              {service.groups[0].items.map((item, index) => (
                <Reveal as="li" key={item.title} delay={(index % 3) * 80} className="border-t border-edge pt-5">
                  <h3 className="font-title text-xl text-white">{item.title}</h3>
                  <p className="mt-2 text-text-soft">{item.description}</p>
                </Reveal>
              ))}
            </ul>
          </div>
        </section>
      )}

      <section aria-labelledby="outcomes-title" className="section-pad">
        <div className={cx('shell grid gap-14', service.supporting && 'lg:grid-cols-2 lg:gap-24')}>
          <div>
            <h2 id="outcomes-title" className="font-display text-heading text-white">
              Business outcomes
            </h2>
            <ul className={cx('mt-7', !service.supporting && 'grid gap-x-12 sm:grid-cols-2')}>
              {service.outcomes.map((outcome) => (
                <li key={outcome} className={cx('font-title border-t border-edge py-4 text-2xl', accent)}>
                  {outcome}
                </li>
              ))}
            </ul>
          </div>
          {service.supporting && (
            <div>
              <h2 className="font-display text-heading text-white">{service.supporting.title}</h2>
              <ul className="mt-7">
                {service.supporting.items.map((item) => (
                  <li key={item} className="border-t border-edge py-4 text-lg text-text">
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </section>

      <FaqSection title="Common questions" items={service.faqs} />

      <section aria-labelledby="related-title" className="section-pad">
        <div className="shell">
          <h2 id="related-title" className="font-display text-title text-white">
            Connected services
          </h2>
          <ul className="mt-10 grid gap-5 md:grid-cols-3">
            {related.map((item, index) => (
              <Reveal as="li" key={item.id} effect="depth" delay={index * 90}>
                <ServiceCard service={item} />
              </Reveal>
            ))}
          </ul>
        </div>
      </section>
      <CtaBand to={enquiry} world={service.id} />
    </>
  );
}
