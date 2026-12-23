import { Reveal } from '@/components/animations/Reveal';
import { getService } from '@/content/services';
import { AgentMap } from './AgentMap';
import { ServiceIntro } from './ServiceIntro';
import { ServiceOutcomes } from './ServiceOutcomes';

const service = getService('ai');

export function AiSection() {
  return (
    <section aria-labelledby="ai-title" className="section-pad overflow-x-clip">
      <div className="shell">
        <ServiceIntro service={service} flip />
        <Reveal effect="depth" className="mt-14">
          <AgentMap />
        </Reveal>
        <ul className="mt-14 grid gap-x-12 gap-y-4 sm:mt-20 sm:grid-cols-2 sm:gap-y-10 lg:grid-cols-3">
          {service.groups[0].items.map((item, index) => (
            <Reveal as="li" key={item.title} delay={(index % 3) * 80} className="group">
              <span aria-hidden className="block h-px bg-white/18 transition-colors duration-500 group-hover:bg-ai" />
              <h3 className="font-title mt-4 text-xl text-white sm:mt-5">{item.title}</h3>
              <p className="mt-2 text-text-soft max-sm:hidden">{item.description}</p>
            </Reveal>
          ))}
        </ul>
        <ServiceOutcomes service={service} />
      </div>
    </section>
  );
}
