import type { CSSProperties } from 'react';
import { Reveal } from '@/components/animations/Reveal';
import { WordRise } from '@/components/animations/WordRise';
import { ButtonLink } from '@/components/common/Button';
import { CtaBand } from '@/components/common/CtaBand';
import { PageHero } from '@/components/layout/PageHero';
import { pageSeo } from '@/content/seoContent';
import { servicePath, services } from '@/content/services';
import { Planet, RingedPlanet } from '@/galaxy/anchors';
import { ServiceFormation } from '@/sections/services/ServiceIntro';
import { breadcrumbSchema } from '@/seo/schemas';
import { SEO } from '@/seo/SEO';
import type { PillarId } from '@/types/service';
import { pillarAccent } from '@/utils/constants';
import { cx } from '@/utils/helpers';

const crumbs = [
  { label: 'Home', to: '/' },
  { label: 'Services', to: '/services' },
];

/** Where each world sits in the banner: `place` keeps labels on screen on phones. AI is the ringed giant. */
const SYSTEM: { id: PillarId; place: string; size: string }[] = [
  { id: 'engineering', place: 'left-[19%] top-[10%] lg:left-[9%] lg:top-[13%]', size: 'size-20 lg:size-32' },
  { id: 'ai', place: 'left-[54%] top-[48%]', size: 'size-[46vw] max-w-60 max-h-60 lg:size-[12rem] xl:size-[17rem] lg:max-w-none lg:max-h-none' },
  { id: 'security', place: 'left-[80%] top-[12%] lg:left-[90%] lg:top-[15%]', size: 'size-16 lg:size-24' },
  { id: 'academy', place: 'left-[80%] top-[90%]', size: 'size-18 lg:size-28' },
];

/** The four services as one planetary system; each world jumps to its section. */
function ServiceSystem() {
  return (
    <ul>
        {SYSTEM.map(({ id, place, size }, index) => {
          const service = services.find((item) => item.id === id)!;
          return (
            <li key={id} className={cx('absolute -translate-1/2', place)}>
              <a
                href={`#${id}`}
                className="group float-slow flex flex-col items-center"
                style={{ '--float-delay': `${-index * 1.7}s` } as CSSProperties}
              >
                {id === 'ai' ? (
                  <span className={cx('relative block', size)}>
                    <RingedPlanet world="ai" colors="ai" className="absolute! inset-[-46%]" />
                  </span>
                ) : (
                  <Planet world={id} className={cx('transition-transform duration-700 ease-out-expo group-hover:scale-115', size)} />
                )}
                <span className={cx('relative mt-2 rounded-full bg-ink-950/80 px-3 py-0.5 text-sm font-semibold whitespace-nowrap text-white lg:text-base', id === 'ai' && 'lg:mt-16')}>
                  {service.pillar}
                </span>
              </a>
            </li>
          );
        })}
      </ul>
  );
}

export default function Services() {
  return (
    <>
      <SEO {...pageSeo.services} path="/services" schemas={[breadcrumbSchema(crumbs)]} />
      <PageHero
        crumbs={crumbs}
        title="Four services, built to work together."
        lead="Start with one or combine them. Software, AI, security and skills are planned as one ecosystem, so progress in one strengthens the others."
        visual={<ServiceSystem />}
      />
      {services.map((service, index) => (
        <section key={service.id} id={service.id} aria-labelledby={`${service.id}-title`} className="overflow-x-clip py-16 lg:py-24">
          <div className="shell grid items-center gap-x-16 gap-y-4 lg:min-h-[44rem] lg:grid-cols-2">
            <ServiceFormation
              service={service}
              className={cx('h-[84vw] max-h-[28rem] lg:h-[42rem] lg:max-h-none', index % 2 === 0 && 'lg:order-2')}
            />
            <div className="relative">
              <Reveal>
                <p className={cx('text-lg font-semibold', pillarAccent[service.id].text)}>{service.pillar}</p>
              </Reveal>
              <Reveal effect="words">
                <h2 id={`${service.id}-title`} className="font-display mt-3 text-title text-white">
                  <WordRise text={service.name} />
                </h2>
              </Reveal>
              <Reveal delay={120}>
                <p className="mt-6 max-w-[56ch] text-lead text-text-soft">{service.definition.answer}</p>
                <ul className="font-title mt-8 grid gap-x-8 sm:grid-cols-2">
                  {service.outcomes.map((outcome) => (
                    <li key={outcome} className="border-t border-edge py-3 text-lg text-white">
                      {outcome}
                    </li>
                  ))}
                </ul>
                <ButtonLink to={servicePath(service)} variant={index === 0 ? 'primary' : 'outline'} icon="forward" className="mt-8">
                  {`Explore ${service.name}`}
                </ButtonLink>
              </Reveal>
            </div>
          </div>
        </section>
      ))}
      <CtaBand />
    </>
  );
}
