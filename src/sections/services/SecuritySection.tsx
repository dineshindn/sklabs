import { Reveal } from '@/components/animations/Reveal';
import { getService } from '@/content/services';
import { DefenceRings } from './DefenceRings';
import { ServiceIntro } from './ServiceIntro';
import { ServiceOutcomes } from './ServiceOutcomes';

const service = getService('security');

export function SecuritySection() {
  return (
    <section aria-labelledby="security-title" className="section-pad overflow-x-clip">
      <div className="shell">
        <ServiceIntro service={service} />
        <Reveal effect="depth" className="mt-14">
          <DefenceRings />
        </Reveal>
        <div className="mt-16 grid gap-12 lg:grid-cols-[1.7fr_1fr] lg:gap-20">
          <Reveal>
            <h3 className="font-title text-xl text-text">{service.groups[0].title}</h3>
            <dl className="mt-5 divide-y divide-edge border-y border-edge">
              {service.groups[0].items.map((item) => (
                <div key={item.title} className="grid gap-1 py-3.5 sm:py-4 sm:grid-cols-[15rem_1fr] sm:gap-8">
                  <dt className="font-semibold text-text">{item.title}</dt>
                  <dd className="text-text-soft max-sm:hidden">{item.description}</dd>
                </div>
              ))}
            </dl>
          </Reveal>
          {service.supporting && (
            <Reveal delay={120} className="panel self-start p-7 lg:sticky lg:top-28">
              <h3 className="font-title text-xl text-text">{service.supporting.title}</h3>
              <ul className="mt-5 grid gap-3.5">
                {service.supporting.items.map((item) => (
                  <li key={item} className="flex gap-3 text-text-soft">
                    <svg aria-hidden viewBox="0 0 16 16" className="mt-1 size-4 shrink-0 text-sec">
                      <path d="M8 1l6 2.200v4.600c0 3.500-2.500 6-6 7.200-3.500-1.200-6-3.700-6-7.200V3.200Z" fill="currentColor" />
                    </svg>
                    {item}
                  </li>
                ))}
              </ul>
            </Reveal>
          )}
        </div>
        <ServiceOutcomes service={service} />
      </div>
    </section>
  );
}
