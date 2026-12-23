import { Reveal } from '@/components/animations/Reveal';
import { WordRise } from '@/components/animations/WordRise';
import { ServiceCard } from '@/components/cards/ServiceCard';
import { CtaBand } from '@/components/common/CtaBand';
import { PageHero } from '@/components/layout/PageHero';
import { industries, industriesIntro } from '@/content/industries';
import { pageSeo } from '@/content/seoContent';
import { services } from '@/content/services';
import { Formation } from '@/galaxy/anchors';
import { IndustryFormation } from '@/sections/industries/IndustryFormation';
import { breadcrumbSchema } from '@/seo/schemas';
import { SEO } from '@/seo/SEO';
import { cx } from '@/utils/helpers';

const crumbs = [
  { label: 'Home', to: '/' },
  { label: 'Industries', to: '/industries' },
];

/** Stars of the banner's constellation, clockwise: distance from the nearer side, and from the top, in percent. */
const STARS = [
  { side: 'left', x: 6, y: 8 },
  { side: 'right', x: 8, y: 3 },
  { side: 'right', x: 0, y: 22 },
  { side: 'right', x: 0, y: 72 },
  { side: 'right', x: 2, y: 88 },
  { side: 'right', x: 34, y: 99 },
  { side: 'left', x: 2, y: 86 },
  { side: 'left', x: 0, y: 26 },
] as const;

/** Every industry as a star around one turning globe. The labels need room, so they appear from xl up. */
function IndustryConstellation() {
  return (
    <>
      <Formation shape="globe" colors="ice" tilt={0.2} scale={0.62} className="absolute inset-0" />
      <ul className="hidden xl:block">
        {industries.map((industry, index) => (
          <li key={industry.id} className="absolute -translate-y-1/2" style={{ [STARS[index].side]: `${STARS[index].x}%`, top: `${STARS[index].y}%` }}>
            <a
              href={`#${industry.id}`}
              className="group flex min-h-11 items-center gap-2.5 rounded-full border border-edge bg-ink-950/75 py-2 pr-4 pl-3 text-sm font-semibold whitespace-nowrap text-text transition-colors hover:border-ice hover:text-white"
            >
              <span aria-hidden className="size-2.5 rounded-full bg-sun shadow-[0_0_14px_4px_rgb(255_207_138/0.55)] transition-transform group-hover:scale-150" />
              {industry.name}
            </a>
          </li>
        ))}
      </ul>
    </>
  );
}

export default function Industries() {
  const { title, lead, note } = industriesIntro;
  return (
    <>
      <SEO {...pageSeo.industries} path="/industries" schemas={[breadcrumbSchema(crumbs)]} />
      <PageHero crumbs={crumbs} title={title.join(' ')} lead={lead} visual={<IndustryConstellation />} />
      {industries.map((industry, index) => (
        <section key={industry.id} id={industry.id} aria-labelledby={`${industry.id}-title`} className="overflow-x-clip py-14 lg:py-20">
          <div className="shell grid items-center gap-x-16 gap-y-4 lg:min-h-[42rem] lg:grid-cols-2">
            <IndustryFormation
              id={industry.id}
              className={cx('h-[84vw] max-h-[28rem] lg:h-[42rem] lg:max-h-none', index % 2 === 1 && 'lg:order-2')}
            />
            <div className="relative">
              <Reveal>
                <h2 id={`${industry.id}-title`} className="text-lg font-semibold text-sun">
                  {industry.name}
                </h2>
              </Reveal>
              <Reveal effect="words">
                <p className="font-display mt-3 text-title text-white">
                  <WordRise text={industry.heading} />
                </p>
              </Reveal>
              <Reveal delay={120}>
                <p className="mt-6 max-w-[52ch] text-lead text-text-soft">{industry.description}</p>
                <ul className="font-title mt-8 grid gap-x-8 sm:grid-cols-2">
                  {industry.focus.map((item) => (
                    <li key={item} className="border-t border-edge py-3.5 text-lg text-white">
                      {item}
                    </li>
                  ))}
                </ul>
              </Reveal>
            </div>
          </div>
        </section>
      ))}
      <section aria-labelledby="industry-services" className="section-pad">
        <div className="shell">
          <Reveal effect="words">
            <h2 id="industry-services" className="font-display max-w-[18ch] text-title text-white">
              <WordRise text="What we bring to each industry" />
            </h2>
          </Reveal>
          <p className="mt-6 max-w-[60ch] text-lead text-text-soft">
            <strong className="font-semibold text-white">{note.strong}</strong> {note.text}
          </p>
          <ul className="mt-12 grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
            {services.map((service, index) => (
              <Reveal as="li" key={service.id} effect="depth" delay={index * 80}>
                <ServiceCard service={service} />
              </Reveal>
            ))}
          </ul>
        </div>
      </section>
      <CtaBand world="security" />
    </>
  );
}
