import { type CSSProperties, useCallback, useRef, useState } from 'react';
import { SectionHeading } from '@/components/common/SectionHeading';
import { starPath } from '@/components/illustrations/star';
import { journey } from '@/content/homepage';
import { Formation } from '@/galaxy/anchors';
import { useScrollProgress } from '@/hooks/useScrollProgress';
import { cx } from '@/utils/helpers';

const { stages } = journey;
const LAST = stages.length - 1;

/** Horizontal timeline from lg, vertical below. The line fills with scroll, or to the stage pointed at. */
export function JourneySection() {
  const track = useRef<HTMLOListElement>(null);
  const [reached, setReached] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const current = picked ?? reached;

  useScrollProgress(
    track,
    useCallback((progress: number) => setReached(Math.min(LAST, Math.floor(progress * (LAST + 1.2)))), []),
    { start: 0.82, end: 0.62 },
  );

  return (
    <section aria-labelledby="journey-title" className="section-pad overflow-clip">
      <div className="shell">
        <div className="grid items-center gap-x-10 lg:grid-cols-[1.5fr_1fr]">
          <Formation shape="rocket" colors="galaxy" tilt={0.1} roll={-0.75} scale={0.98} className="h-[70vw] max-h-88 lg:order-2 lg:h-[30rem] lg:max-h-none" />
          <SectionHeading id="journey-title" lines={journey.title} lead={journey.lead} className="relative" />
        </div>
        <ol
          ref={track}
          className="relative mt-12 grid gap-10 lg:mt-14 lg:grid-cols-5 lg:gap-6"
          style={{ '--fill': current / LAST } as CSSProperties}
          onMouseLeave={() => setPicked(null)}
        >
          <li aria-hidden className="absolute top-7 bottom-7 left-7 w-0.5 bg-white/12 lg:top-7 lg:right-[calc(20%-3.5rem)] lg:bottom-auto lg:h-0.5 lg:w-auto">
            <span className="block size-full origin-top scale-y-(--fill) bg-brand transition-transform duration-1000 ease-out-expo lg:origin-left lg:scale-x-(--fill) lg:scale-y-100" />
          </li>
          {stages.map((stage, index) => {
            const done = index <= current;
            const active = index === current;
            return (
              <li key={stage.title} className="relative">
                <button
                  type="button"
                  aria-current={active ? 'step' : undefined}
                  onClick={() => setPicked(index)}
                  onMouseEnter={() => setPicked(index)}
                  onFocus={() => setPicked(index)}
                  onBlur={() => setPicked(null)}
                  className="group flex w-full gap-6 text-left lg:flex-col lg:gap-8"
                >
                  <span
                    className={cx(
                      'relative grid size-14 shrink-0 place-items-center rounded-full border-2 transition-[background-color,border-color,transform] duration-500 ease-out-expo',
                      done ? 'border-brand-soft bg-brand shadow-[0_0_44px_4px_rgb(23_102_255/0.75)]' : 'border-white/25 bg-ink-900',
                      active && 'scale-115',
                    )}
                  >
                    <svg aria-hidden viewBox="0 0 24 24" className={cx('size-6 transition-colors duration-500', done ? 'text-white' : 'text-white/30')}>
                      <path d={starPath(12, 12, 11)} fill="currentColor" />
                    </svg>
                  </span>
                  <span className="block pt-1.5 lg:pt-0">
                    <span
                      className={cx(
                        'font-display block text-3xl transition-colors duration-500 xl:text-[2.35rem]',
                        active ? 'text-brand-soft' : 'text-text',
                      )}
                    >
                      {stage.title}
                    </span>
                    <span className="mt-3 block font-semibold text-text">{stage.heading}</span>
                    <span className="mt-1.5 block text-text-soft">{stage.description}</span>
                  </span>
                </button>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
