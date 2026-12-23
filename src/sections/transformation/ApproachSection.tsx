import { useCallback, useRef, useState } from 'react';
import { Reveal } from '@/components/animations/Reveal';
import { ButtonLink } from '@/components/common/Button';
import { SectionHeading } from '@/components/common/SectionHeading';
import { approach } from '@/content/homepage';
import { Formation } from '@/galaxy/anchors';
import type { ShapeId } from '@/galaxy/formations';
import { useScrollProgress } from '@/hooks/useScrollProgress';
import { SECTION_IDS } from '@/utils/constants';
import { cx } from '@/utils/helpers';

const { stages, cta } = approach;
/** What the stars build while each stage is read. */
const SHAPES: ShapeId[] = ['globe', 'brain', 'cubes', 'gears', 'star'];

/** How an engagement runs: the heading and its 3D shape hold still while the stages pass. */
export function ApproachSection() {
  const list = useRef<HTMLOListElement>(null);
  const [active, setActive] = useState(0);
  useScrollProgress(
    list,
    useCallback((progress: number) => setActive(Math.min(stages.length - 1, Math.floor(progress * stages.length))), []),
    { start: 0.6, end: 0.5 },
  );

  return (
    <section aria-labelledby="approach-title" className="section-pad">
      <div className="shell grid gap-12 lg:grid-cols-[1fr_1.1fr] lg:gap-24">
        <div>
          <div className="lg:sticky lg:top-28">
            <SectionHeading id="approach-title" lines={approach.title} />
            <Formation
              shape={SHAPES[active]}
              colors="ice"
              turn={SHAPES[active] === 'gears' ? 'sway' : 'spin'}
              scale={0.74}
              className="mt-6 hidden h-[52svh] lg:block"
            />
          </div>
        </div>
        <div>
          <ol ref={list}>
            {stages.map((stage, index) => (
              <li key={stage.title} className="border-t border-edge py-10 first:border-t-0 first:pt-0 lg:py-14">
                <p className={cx('text-lg font-semibold transition-colors duration-500', index === active ? 'text-brand-soft' : 'text-text-soft')}>
                  {index + 1}. {stage.title}
                </p>
                <h3
                  className={cx(
                    'font-display mt-3 text-heading transition-colors duration-500',
                    index === active ? 'text-text' : 'lg:text-text-soft',
                  )}
                >
                  {stage.heading}
                </h3>
                <p className="mt-3 max-w-[52ch] text-lead text-text-soft">{stage.description}</p>
              </li>
            ))}
          </ol>
          <Reveal className="panel p-7 sm:p-10">
            <p className="font-title text-2xl leading-snug text-text">{cta.title}</p>
            <p className="mt-3 text-text-soft">{cta.text}</p>
            <ButtonLink to={`/#${SECTION_IDS.contact}`} icon="forward" className="mt-7">
              {cta.action}
            </ButtonLink>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
