import { type CSSProperties, useState } from 'react';
import { Reveal } from '@/components/animations/Reveal';
import { SectionHeading } from '@/components/common/SectionHeading';
import { philosophy } from '@/content/homepage';
import { Formation, Planet } from '@/galaxy/anchors';
import type { PillarId } from '@/types/service';
import { cx } from '@/utils/helpers';

const { concepts, centre } = philosophy;
const WORLDS: { world: PillarId; x: number; y: number }[] = [
  { world: 'academy', x: 50, y: 13 },
  { world: 'security', x: 15, y: 78 },
  { world: 'ai', x: 85, y: 78 },
];

/** Three worlds held in balance around the value they create. The chosen one comes closer. */
function Balance({ active, onPick }: { active: number; onPick: (index: number) => void }) {
  return (
    <div aria-hidden className="relative mx-auto aspect-square w-full max-w-[40rem]">
      <Formation shape="star" colors="galaxy" scale={0.82} className="absolute inset-[24%]" />
      <p className="absolute top-[70%] left-1/2 -translate-x-1/2 font-semibold whitespace-nowrap text-sun">{centre}</p>
      {WORLDS.map(({ world, x, y }, index) => (
        // Pointer shortcut for the list beside it, which carries the accessible controls.
        <button
          key={world}
          type="button"
          tabIndex={-1}
          className="float-slow absolute text-center"
          style={{ left: `${x}%`, top: `${y}%`, translate: '-50% -50%', '--float-delay': `${-index * 2}s` } as CSSProperties}
          onMouseEnter={() => onPick(index)}
          onClick={() => onPick(index)}
        >
          <Planet
            world={world}
            className={cx('mx-auto size-24 transition-transform duration-1000 ease-out-expo sm:size-36', index === active ? 'scale-125' : 'scale-75')}
          />
          <span className={cx('font-title mt-3 block text-lg transition-colors duration-500 sm:text-2xl', index === active ? 'text-white' : 'text-text-soft')}>
            {concepts[index].name}
          </span>
        </button>
      ))}
    </div>
  );
}

/** Skills, Knowledge and Labs, which only create value together. */
export function PhilosophySection() {
  const [active, setActive] = useState(0);
  return (
    <section aria-labelledby="philosophy-title" className="section-pad overflow-x-clip">
      <div className="shell">
        <SectionHeading id="philosophy-title" lines={philosophy.title} />
        <div className="mt-14 grid items-center gap-12 lg:mt-20 lg:grid-cols-2 lg:gap-20">
          <Balance active={active} onPick={setActive} />
          <Reveal as="ul" className="border-t border-edge">
            {concepts.map((concept, index) => {
              const open = index === active;
              return (
                <li key={concept.id} className="border-b border-edge">
                  <h3>
                    <button
                      type="button"
                      aria-expanded={open}
                      aria-controls={`concept-${concept.id}`}
                      onClick={() => setActive(index)}
                      className="w-full py-6 text-left"
                    >
                      <span className={cx('font-display block text-title transition-colors duration-500', open ? 'text-white' : 'text-text-soft')}>
                        {concept.name}
                      </span>
                    </button>
                  </h3>
                  <div id={`concept-${concept.id}`} hidden={!open} className="panel-in pb-8">
                    <p className="font-title text-xl text-ice">{concept.heading}</p>
                    <p className="mt-3 max-w-[56ch] text-lead text-text-soft">{concept.text}</p>
                  </div>
                </li>
              );
            })}
          </Reveal>
        </div>
      </div>
    </section>
  );
}
