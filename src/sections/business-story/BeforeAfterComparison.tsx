import { animate } from 'motion/react';
import { Check, Minus } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { SwapPanel } from '@/components/animations/SwapPanel';
import { businessStory } from '@/content/homepage';
import { useInView } from '@/hooks/useInView';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { cx } from '@/utils/helpers';
import { OperatingModel } from './OperatingModel';

const { before, after, shifts } = businessStory;

/**
 * One control moves the business from "today" to "built to grow": the network
 * untangles and each working practice flips in turn. Plays once when first
 * seen, then belongs to the visitor.
 */
export function BeforeAfterComparison() {
  const { ref, inView } = useInView<HTMLDivElement>({ rootMargin: '-30% 0px', once: true });
  const reducedMotion = useReducedMotion();
  const [value, setValue] = useState(0);
  const playback = useRef<{ stop: () => void } | null>(null);

  useEffect(() => {
    if (!inView) return;
    if (reducedMotion) {
      setValue(100);
      return;
    }
    const controls = animate(0, 100, { duration: 3.4, delay: 0.5, ease: 'easeInOut', onUpdate: (latest) => setValue(Math.round(latest)) });
    playback.current = controls;
    return () => controls.stop();
  }, [inView, reducedMotion]);

  const amount = value / 100;
  const changed = shifts.filter((_, index) => amount > (index + 0.5) / shifts.length).length;
  const state = amount > 0.5 ? after : before;

  return (
    <div ref={ref} className="grid gap-12 lg:grid-cols-[1.1fr_1fr] lg:items-center lg:gap-20">
      <div>
        <OperatingModel amount={amount} />
        <div className="mt-6">
          <label htmlFor="scale-slider" className="sr-only">
            Compare the business today with one built to grow
          </label>
          <input
            id="scale-slider"
            type="range"
            min={0}
            max={100}
            value={value}
            aria-valuetext={`${changed} of ${shifts.length} practices changed`}
            onPointerDown={() => playback.current?.stop()}
            onChange={(event) => {
              playback.current?.stop();
              setValue(Number(event.target.value));
            }}
            className="scale-slider"
            style={{ '--value': `${value}%` } as React.CSSProperties}
          />
          <div aria-hidden className="mt-2 flex justify-between text-sm font-medium">
            <span className={amount > 0.5 ? 'text-text-soft' : 'text-white'}>{before.label}</span>
            <span className={amount > 0.5 ? 'text-ice' : 'text-text-soft'}>{after.label}</span>
          </div>
        </div>
      </div>
      <div>
        <SwapPanel panelKey={state.label} className="min-h-52 sm:min-h-44">
          <h3 className="font-display text-heading text-white">{state.title}</h3>
          <p className="mt-3 max-w-[54ch] text-text-soft">{state.text}</p>
        </SwapPanel>
        <table className="mt-6 w-full border-collapse text-left text-base sm:text-base">
          <thead>
            <tr className="text-sm text-text-soft">
              <th scope="col" className="w-1/2 pb-3 font-medium">
                Before
              </th>
              <th scope="col" className="pb-3 font-medium">
                After
              </th>
            </tr>
          </thead>
          <tbody>
            {shifts.map((shift, index) => {
              const on = index < changed;
              return (
                <tr key={shift.to} className="border-t border-white/12 align-top">
                  <td className={cx('py-3.5 pr-4 transition-colors duration-500', on ? 'text-text-soft' : 'font-semibold text-white')}>
                    <span className="flex gap-2">
                      <Minus aria-hidden className="mt-1 size-4 shrink-0" />
                      {shift.from}
                    </span>
                  </td>
                  <td className={cx('py-3.5 transition-colors duration-500', on ? 'font-semibold text-ice' : 'text-text-soft')}>
                    <span className="flex gap-2">
                      <Check
                        aria-hidden
                        className={cx('mt-1 size-4 shrink-0 transition-transform duration-500 ease-out-expo', on ? 'scale-100' : 'scale-0')}
                      />
                      {shift.to}
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
