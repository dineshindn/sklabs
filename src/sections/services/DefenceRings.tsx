import type { CSSProperties } from 'react';
import { useState } from 'react';
import { securityLayers } from '@/content/homepage';
import { cx } from '@/utils/helpers';

const CENTRE = 200;
const OUTER = 182;
const STEP = 31;

/** Defence in depth, drawn as rings around the thing being protected. */
export function DefenceRings() {
  const [active, setActive] = useState(securityLayers.length - 1);
  return (
    <div className="grid items-center gap-8 panel overflow-clip p-6 sm:p-10 lg:grid-cols-[1.05fr_1fr] lg:gap-16 lg:p-14">
      <svg aria-hidden viewBox="0 0 400 400" className="mx-auto w-full max-w-[30rem]" fill="none">
        {securityLayers.map((layer, index) => {
          const radius = OUTER - index * STEP;
          const on = index === active;
          const length = 2 * Math.PI * radius;
          return (
            // Pointer shortcut for the list beside it, which carries the accessible controls.
            <g key={layer.id} className="cursor-pointer" onMouseEnter={() => setActive(index)} onClick={() => setActive(index)}>
              <circle cx={CENTRE} cy={CENTRE} r={radius} stroke="transparent" strokeWidth={STEP} />
              <circle
                cx={CENTRE}
                cy={CENTRE}
                r={radius}
                stroke="var(--color-sec)"
                strokeOpacity={on ? 1 : 0.22}
                strokeWidth={on ? 9 : 2}
                className="transition-[stroke-width,stroke-opacity] duration-500 ease-out-expo"
              />
              <g className="spin-slow" style={{ '--spin-time': `${26 + index * 9}s`, animationDirection: index % 2 ? 'reverse' : 'normal' } as CSSProperties}>
                <circle
                  cx={CENTRE}
                  cy={CENTRE}
                  r={radius}
                  stroke="var(--color-ice)"
                  strokeOpacity={on ? 1 : 0.6}
                  strokeWidth={on ? 9 : 4}
                  strokeLinecap="round"
                  strokeDasharray={`${length * 0.07} ${length * 0.43}`}
                />
              </g>
            </g>
          );
        })}
        <circle cx={CENTRE} cy={CENTRE} r={30} fill="var(--color-sec)" fillOpacity={0.18} />
        <path
          d="M200 180l16 6v13c0 10-7 17-16 21-9-4-16-11-16-21v-13Z"
          fill="var(--color-sec)"
          stroke="var(--color-ink-900)"
          strokeWidth={2}
        />
      </svg>
      <ul>
        {securityLayers.map((layer, index) => {
          const on = index === active;
          return (
            <li key={layer.id} className="border-b border-white/12 last:border-0">
              <button
                type="button"
                aria-pressed={on}
                onClick={() => setActive(index)}
                onMouseEnter={() => setActive(index)}
                className="w-full py-4 text-left"
              >
                <span className={cx('font-title block text-xl transition-colors sm:text-2xl', on ? 'text-sec' : 'text-white')}>
                  {layer.name}
                </span>
                <span className="mt-1 block text-base text-text-soft">{layer.covers}</span>
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
