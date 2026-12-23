import { Reveal } from '@/components/animations/Reveal';
import { SectionHeading } from '@/components/common/SectionHeading';
import { businessStory } from '@/content/homepage';
import { BeforeAfterComparison } from './BeforeAfterComparison';

export function BusinessStorySection() {
  const { title, lead, question, questionLead, waiting } = businessStory;
  return (
    <section aria-labelledby="story-title" className="section-pad">
      <div className="shell">
        <SectionHeading id="story-title" lines={title} lead={lead} />
        <div className="mt-14 lg:mt-16">
          <BeforeAfterComparison />
        </div>
        <Reveal className="mt-24 border-l-4 border-brand pl-6 sm:pl-10">
          <p className="max-w-[60ch] text-lead text-text-soft">{questionLead}</p>
          <p className="font-display mt-3 max-w-[24ch] text-title text-white">{question}</p>
        </Reveal>
        <div className="mt-24 grid gap-10 lg:grid-cols-[1fr_2fr] lg:gap-20">
          <Reveal>
            <h3 className="font-display text-heading text-white">{waiting.title}</h3>
          </Reveal>
          <dl className="grid gap-x-12 gap-y-9 sm:grid-cols-2">
            {waiting.costs.map((cost, index) => (
              <Reveal key={cost.title} delay={(index % 2) * 90}>
                <dt className="font-title text-lg text-white">{cost.title}</dt>
                <dd className="mt-2 text-text-soft">{cost.text}</dd>
              </Reveal>
            ))}
          </dl>
          <p className="max-w-[70ch] text-text-soft lg:col-start-2">{waiting.footnote}</p>
        </div>
      </div>
    </section>
  );
}
