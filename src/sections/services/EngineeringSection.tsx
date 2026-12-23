import { Reveal } from '@/components/animations/Reveal';
import { getService } from '@/content/services';
import { DeliveryWorkspace } from './DeliveryWorkspace';
import { ServiceIntro } from './ServiceIntro';
import { ServiceOutcomes } from './ServiceOutcomes';

const service = getService('engineering');

export function EngineeringSection() {
  return (
    <section aria-labelledby="engineering-title" className="section-pad overflow-x-clip">
      <div className="shell">
        <ServiceIntro service={service} />
        <Reveal effect="depth" className="mt-14">
          <DeliveryWorkspace items={service.groups[0].items} />
        </Reveal>
        {service.supporting && (
          <Reveal className="mt-12 grid gap-4 lg:grid-cols-[16rem_1fr] lg:gap-12">
            <h3 className="font-title text-xl text-white">{service.supporting.title}</h3>
            <ul className="flex flex-wrap gap-2.5">
              {service.supporting.items.map((item) => (
                <li key={item} className="rounded-full border border-edge bg-ink-900/70 px-5 py-2 text-text">
                  {item}
                </li>
              ))}
            </ul>
          </Reveal>
        )}
        <ServiceOutcomes service={service} />
      </div>
    </section>
  );
}
