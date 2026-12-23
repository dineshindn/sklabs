import { Reveal } from '@/components/animations/Reveal';
import { WordRise } from '@/components/animations/WordRise';
import { ButtonLink } from '@/components/common/Button';
import { closingCta } from '@/content/homepage';
import { Planet } from '@/galaxy/anchors';
import type { PillarId } from '@/types/service';

/** Closing call to action for inner pages, above the horizon of a planet at sunrise. */
export function CtaBand({ to = '/contact', world = 'engineering' }: { to?: string; world?: PillarId }) {
  return (
    <section aria-label="Contact SK Labs" className="relative overflow-x-clip pt-28 pb-[21rem] text-center lg:pt-40 lg:pb-[27rem]">
      <div className="shell flex flex-col items-center">
        <Reveal effect="words">
          <h2 className="font-display max-w-[18ch] text-title text-white">
            <WordRise text={closingCta.title} />
          </h2>
        </Reveal>
        <Reveal delay={150}>
          <p className="mx-auto mt-6 max-w-[50ch] text-lead text-text-soft">{closingCta.text}</p>
          <ButtonLink to={to} variant="white" icon="forward" className="mt-9">
            {closingCta.action}
          </ButtonLink>
        </Reveal>
      </div>
      {/* The footer is opaque, so only the top of the planet shows. */}
      <Planet
        world={world}
        sun={[0.12, 1, 0.12]}
        className="absolute bottom-[calc(12rem-190vw)] left-1/2 size-[190vw] -translate-x-1/2 lg:bottom-[calc(16rem-150vw)] lg:size-[150vw]"
      />
    </section>
  );
}
