import { ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router';
import { Reveal } from '@/components/animations/Reveal';
import { TiltCard } from '@/components/animations/TiltCard';
import { SectionHeading } from '@/components/common/SectionHeading';
import { Unbroken } from '@/components/common/Unbroken';
import { audience } from '@/content/homepage';
import { Planet } from '@/galaxy/anchors';
import type { PillarId } from '@/types/service';

const WORLDS: PillarId[] = ['engineering', 'ai', 'academy'];

/** Three audiences, each on a card with its own world rising inside. */
export function AudienceSection() {
  return (
    <section aria-labelledby="audience-title" className="section-pad overflow-x-clip">
      <div className="shell">
        <SectionHeading id="audience-title" lines={audience.title} />
        <ul className="mt-14 grid gap-5 lg:grid-cols-3">
          {audience.groups.map((group, index) => (
            <Reveal as="li" key={group.name} effect="depth" delay={index * 90}>
              <TiltCard>
                <Link to={`/contact?service=${group.service}`} className="glass group flex h-full flex-col p-8 sm:p-10">
                  <Planet
                    world={WORLDS[index]}
                    className="size-40 self-end transition-transform duration-700 ease-out-expo group-hover:scale-112 lg:size-48"
                  />
                  <h3 className="font-display mt-8 text-heading text-white">{group.name}</h3>
                  <p className="mt-4 mb-8 text-lead text-text-soft">
                    <Unbroken text={group.text} />
                  </p>
                  <span className="mt-auto flex items-center justify-between gap-4 border-t border-edge pt-6 font-semibold text-white">
                    {group.cta}
                    <ArrowUpRight aria-hidden className="size-5 shrink-0 transition-transform duration-500 ease-out-expo group-hover:rotate-45" />
                  </span>
                </Link>
              </TiltCard>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  );
}
