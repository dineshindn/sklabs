import { useState } from 'react';
import { Reveal } from '@/components/animations/Reveal';
import { SectionHeading } from '@/components/common/SectionHeading';
import { TextLink } from '@/components/common/TextLink';
import { industries, industriesIntro } from '@/content/industries';
import { cx } from '@/utils/helpers';
import { IndustryFormation } from './IndustryFormation';

/** Choose an industry and the galaxy rearranges itself into that industry's symbol. */
export function IndustriesSection() {
  const [active, setActive] = useState(0);
  const { title, lead, note } = industriesIntro;
  return (
    <section aria-labelledby="industries-title" className="section-pad overflow-x-clip">
      <div className="shell">
        <SectionHeading id="industries-title" lines={title} lead={lead} />
        <div className="mt-12 grid items-center gap-x-14 lg:mt-16 lg:grid-cols-[1fr_1.15fr]">
          <Reveal>
            <ul className="flex flex-wrap gap-2 lg:block">
              {industries.map((industry, index) => {
                const on = index === active;
                return (
                  <li key={industry.id} className="lg:border-b lg:border-edge lg:first:border-t">
                    <button
                      type="button"
                      aria-pressed={on}
                      onClick={() => setActive(index)}
                      onMouseEnter={() => setActive(index)}
                      className={cx(
                        'min-h-11 text-left transition-[color,background-color,border-color,padding] duration-500 ease-out-expo max-lg:rounded-full max-lg:border max-lg:px-4 max-lg:text-sm max-lg:font-medium',
                        'lg:font-title lg:w-full lg:py-4 lg:text-[1.6rem] lg:leading-tight',
                        on
                          ? 'text-white max-lg:border-brand max-lg:bg-brand lg:pl-5'
                          : 'text-text-soft hover:text-white max-lg:border-edge max-lg:bg-ink-900/70',
                      )}
                    >
                      {industry.name}
                    </button>
                  </li>
                );
              })}
            </ul>
          </Reveal>
          <div>
            <IndustryFormation id={industries[active].id} className="h-[80vw] max-h-[26rem] lg:h-[28rem] lg:max-h-none" />
            <div className="lg:min-h-60">
              {industries.map((industry, index) => (
                <div key={industry.id} hidden={index !== active} className="panel-in relative">
                  <h3 className="font-display text-heading text-white">{industry.heading}</h3>
                  <p className="mt-3 max-w-[56ch] text-lead text-text-soft">{industry.description}</p>
                  <TextLink to={`/industries#${industry.id}`} className="mt-3 text-brand-soft">
                    {`See ${industry.name}`}
                  </TextLink>
                </div>
              ))}
            </div>
          </div>
        </div>
        <Reveal>
          <p className="mt-14 max-w-[62ch] text-lead text-text-soft">
            <strong className="font-semibold text-white">{note.strong}</strong> {note.text}
          </p>
        </Reveal>
      </div>
    </section>
  );
}
