import { Reveal } from '@/components/animations/Reveal';
import { WordRise } from '@/components/animations/WordRise';
import { Formation } from '@/galaxy/anchors';
import type { Service } from '@/types/service';
import { pillarAccent, pillarShape } from '@/utils/constants';
import { cx } from '@/utils/helpers';

interface ServiceIntroProps {
  service: Service;
  /** Puts the 3D shape on the left from lg up. */
  flip?: boolean;
}

/** Opening of a homepage service section: the galaxy forms the service's shape beside its title. */
export function ServiceIntro({ service, flip = false }: ServiceIntroProps) {
  return (
    <div className={cx('grid items-center gap-x-12 gap-y-4', flip ? 'lg:grid-cols-[1fr_1.15fr]' : 'lg:grid-cols-[1.15fr_1fr]')}>
      <ServiceFormation service={service} className={cx('h-[78vw] max-h-[26rem] lg:h-[38rem] lg:max-h-none', !flip && 'lg:order-2')} />
      <div className="relative">
        <Reveal>
          <p className={cx('text-lg font-semibold', pillarAccent[service.id].text)}>
            {service.number} <span aria-hidden>/</span> {service.name}
          </p>
        </Reveal>
        <Reveal effect="words">
          <h2 id={`${service.id}-title`} className="font-display mt-4 text-title text-white">
            <WordRise text={service.positioning} />
          </h2>
        </Reveal>
        <Reveal delay={140}>
          <p className="mt-7 max-w-[56ch] text-lead text-text-soft">{service.lead}</p>
        </Reveal>
      </div>
    </div>
  );
}

/** Reserves space for a service's shape. Shields face front; the rest turn all the way round. */
export function ServiceFormation({ service, className }: { service: Service; className?: string }) {
  return (
    <Formation
      shape={pillarShape[service.id]}
      colors={service.id}
      turn={service.id === 'security' ? 'sway' : 'spin'}
      tilt={service.id === 'engineering' ? 0.45 : 0.14}
      scale={service.id === 'engineering' ? 0.74 : service.id === 'security' ? 0.8 : 0.9}
      className={className}
    />
  );
}
