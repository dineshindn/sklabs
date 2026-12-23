import { Reveal } from '@/components/animations/Reveal';
import { getService } from '@/content/services';
import { LearningSteps } from './LearningSteps';
import { ServiceIntro } from './ServiceIntro';
import { ServiceOutcomes } from './ServiceOutcomes';

const service = getService('academy');

export function AcademySection() {
  return (
    <section aria-labelledby="academy-title" className="section-pad overflow-x-clip">
      <div className="shell">
        <ServiceIntro service={service} flip />
        <Reveal effect="depth" className="mt-14">
          <LearningSteps groups={service.groups} />
        </Reveal>
        <ServiceOutcomes service={service} />
      </div>
    </section>
  );
}
