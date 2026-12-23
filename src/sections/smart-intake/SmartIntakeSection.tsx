import { SectionHeading } from '@/components/common/SectionHeading';
import { intake } from '@/content/homepage';
import { SECTION_IDS } from '@/utils/constants';
import { SmartIntakeWizard } from './SmartIntakeWizard';

export function SmartIntakeSection() {
  return (
    <section
      id={SECTION_IDS.intake}
      aria-labelledby="intake-title"
      className="section-pad overflow-x-clip"
    >
      <div className="shell">
        <SmartIntakeWizard
          aside={
            <div>
              <SectionHeading id="intake-title" lines={intake.title} />
              <p className="mt-6 max-w-[44ch] text-lead text-text-soft">{intake.lead}</p>
            </div>
          }
        />
      </div>
    </section>
  );
}
