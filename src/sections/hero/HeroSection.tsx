import { useRef } from 'react';
import { WordRise } from '@/components/animations/WordRise';
import { ButtonLink } from '@/components/common/Button';
import { starPath } from '@/components/illustrations/star';
import { hero } from '@/content/homepage';
import { SECTION_IDS } from '@/utils/constants';
import { HeroVisual } from './HeroVisual';

export function HeroSection() {
  const section = useRef<HTMLElement>(null);
  const [first, second] = hero.title;
  return (
    <section ref={section} aria-labelledby="hero-title" className="relative isolate overflow-x-clip">
      <div className="shell relative flex flex-col lg:min-h-[max(100svh,44rem)] lg:justify-center">
        <div className="relative z-10 pt-32 lg:max-w-[48rem] lg:py-32">
          <p className="text-base font-semibold text-sun">{hero.eyebrow}</p>
          <h1 id="hero-title" className="words-now font-display mt-6 text-hero text-white">
            <span className="block">
              <WordRise text={first} />
            </span>{' '}
            <span className="block text-brand-soft">
              <WordRise text={second} from={3} />
            </span>
          </h1>
          <p className="mt-8 max-w-[36rem] lg:max-xl:max-w-[26rem] text-lead text-text">{hero.lead}</p>
          <div className="mt-10 flex flex-col gap-3 xs:flex-row xs:flex-wrap">
            <ButtonLink to={`/#${SECTION_IDS.ecosystem}`} icon="forward">
              {hero.primaryCta}
            </ButtonLink>
            <ButtonLink to={`/#${SECTION_IDS.contact}`} variant="outline">
              {hero.secondaryCta}
            </ButtonLink>
          </div>
          <ul className="mt-11 flex flex-wrap gap-x-8 gap-y-3 font-medium text-text">
            {hero.trust.map((item) => (
              <li key={item} className="flex items-center gap-2.5">
                <svg viewBox="0 0 16 16" aria-hidden className="size-4 text-sun">
                  <path d={starPath(8, 8, 8)} fill="currentColor" />
                </svg>
                {item}
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div className="relative mx-auto h-[104vw] max-h-[44rem] w-full lg:absolute lg:inset-y-0 lg:right-0 lg:-z-10 lg:h-auto lg:max-h-none lg:w-[56vw] xl:w-[64vw]">
        <HeroVisual heroRef={section} />
      </div>
    </section>
  );
}
