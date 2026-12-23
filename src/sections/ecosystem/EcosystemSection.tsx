import { ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router';
import { Reveal } from '@/components/animations/Reveal';
import { SectionHeading } from '@/components/common/SectionHeading';
import { Unbroken } from '@/components/common/Unbroken';
import { ecosystem } from '@/content/homepage';
import { servicePath, services } from '@/content/services';
import { Planet } from '@/galaxy/anchors';
import { pillarAccent, SECTION_IDS } from '@/utils/constants';
import { cx } from '@/utils/helpers';

/** Planet size and drop, so the line-up reads as an arc. */
const PLACES = [
  { size: 'lg:size-44 xl:size-52', drop: 'lg:pt-28' },
  { size: 'lg:size-56 xl:size-68', drop: 'lg:pt-2' },
  { size: 'lg:size-52 xl:size-60', drop: 'lg:pt-8' },
  { size: 'lg:size-40 xl:size-48', drop: 'lg:pt-32' },
];

/** The four services as planets in line. */
export function EcosystemSection() {
  return (
    <section id={SECTION_IDS.ecosystem} aria-labelledby="ecosystem-title" className="section-pad overflow-x-clip">
      <div className="shell">
        <div className="grid items-end gap-8 lg:grid-cols-[1.6fr_1fr] lg:gap-20">
          <SectionHeading id="ecosystem-title" lines={ecosystem.title} />
          <Reveal delay={120}>
            <p className="text-lead text-text-soft">{ecosystem.lead}</p>
            <p className="font-title mt-4 text-xl text-sun">{ecosystem.hub}</p>
          </Reveal>
        </div>
        <ul className="mt-16 grid gap-12 sm:grid-cols-2 lg:mt-20 lg:grid-cols-4 lg:gap-8">
            {services.map((service, index) => (
              <li key={service.id} className={PLACES[index].drop}>
                <Link to={servicePath(service)} className="group block text-center">
                  <Reveal effect="approach" delay={index * 110} className={cx('mx-auto size-48', PLACES[index].size)}>
                    <Planet world={service.id} className="size-full transition-transform duration-700 ease-out-expo group-hover:scale-112" />
                  </Reveal>
                  <Reveal delay={index * 110 + 160}>
                    <h3 className="font-display mt-8 text-heading text-white">{service.pillar}</h3>
                    <p className={cx('mt-3 font-semibold', pillarAccent[service.id].text)}>{service.experience}</p>
                    <p className="mx-auto mt-2 max-w-[30ch] text-text-soft">
                      <Unbroken text={service.positioning} />
                    </p>
                    <span className="mt-4 inline-flex items-center gap-1.5 font-semibold text-white">
                      {service.tagline}
                      <ArrowUpRight aria-hidden className="size-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </span>
                  </Reveal>
                </Link>
              </li>
            ))}
          </ul>
      </div>
    </section>
  );
}
