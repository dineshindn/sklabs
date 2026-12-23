import { useState } from 'react';
import { Reveal } from '@/components/animations/Reveal';
import { SectionHeading } from '@/components/common/SectionHeading';
import { dimensions } from '@/content/homepage';
import { cx, round } from '@/utils/helpers';

const { items } = dimensions;
const CENTRE = 260;
const RADIUS = 188;
/** Clockwise from the lower left, so 1-3 climb the left side and 4-6 descend the right. */
const ANGLES = [120, 180, 240, -60, 0, 60].map((degrees) => (degrees * Math.PI) / 180);
/** Left column reads top to bottom as 1, 2, 3. */
const ORDER = [2, 1, 0, 3, 4, 5];
const points = ORDER.map((slot) => ({
  x: round(CENTRE + Math.cos(ANGLES[slot]) * RADIUS),
  y: round(CENTRE + Math.sin(ANGLES[slot]) * RADIUS),
}));

function Wheel({ active, onPick }: { active: number; onPick: (index: number) => void }) {
  return (
    <svg aria-hidden viewBox="0 0 520 520" className="mx-auto w-full max-w-[32rem]" fill="none">
      {points.map((a, i) =>
        points.slice(i + 1).map((b, j) => {
          const lit = i === active || i + j + 1 === active;
          return (
            <path
              key={`${i}-${j}`}
              d={`M${a.x} ${a.y}L${b.x} ${b.y}`}
              stroke="var(--color-brand-soft)"
              strokeOpacity={lit ? 0.75 : 0.14}
              strokeWidth={lit ? 2 : 1.25}
              className="transition-[stroke-opacity] duration-500"
            />
          );
        }),
      )}
      <circle cx={CENTRE} cy={CENTRE} r={70} fill="var(--color-ink-900)" />
      <text x={CENTRE} y={CENTRE - 4} textAnchor="middle" className="fill-white text-[21px] font-semibold">
        Your
      </text>
      <text x={CENTRE} y={CENTRE + 22} textAnchor="middle" className="fill-white text-[21px] font-semibold">
        business
      </text>
      {points.map(({ x, y }, index) => {
        const on = index === active;
        return (
          <g key={index} className="cursor-pointer" onMouseEnter={() => onPick(index)} onClick={() => onPick(index)}>
            <circle cx={x} cy={y} r={44} fill="transparent" />
            <circle
              cx={x}
              cy={y}
              r={on ? 36 : 27}
              fill={on ? 'var(--color-brand)' : 'var(--color-ink-900)'}
              stroke="var(--color-brand-soft)"
              strokeWidth={2}
              className="transition-all duration-500 ease-out-expo"
            />
            <text x={x} y={y + 7} textAnchor="middle" className={cx('text-[20px] font-semibold', on ? 'fill-white' : 'fill-brand-soft')}>
              {index + 1}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

/** Six dimensions, every one linked to every other around the business. */
export function DimensionsSection() {
  const [active, setActive] = useState(0);

  const item = (index: number, side: 'left' | 'right') => (
    <li key={items[index].name}>
      <button
        type="button"
        aria-pressed={index === active}
        onClick={() => setActive(index)}
        onMouseEnter={() => setActive(index)}
        onFocus={() => setActive(index)}
        className={cx(
          'w-full border-l-2 py-1 pl-5 text-left transition-colors duration-500',
          side === 'left' && 'xl:border-r-2 xl:border-l-0 xl:pr-5 xl:pl-0 xl:text-right',
          index === active ? 'border-brand' : 'border-edge',
        )}
      >
        <span className={cx('font-title block text-xl transition-colors duration-500', index === active ? 'text-brand-soft' : 'text-text')}>
          <span className="xl:sr-only">{index + 1}. </span>
          {items[index].name}
        </span>
        <span className="mt-2 block text-text-soft">{items[index].text}</span>
      </button>
    </li>
  );

  return (
    <section aria-labelledby="dimensions-title" className="section-pad">
      <div className="shell">
        <SectionHeading id="dimensions-title" lines={dimensions.title} lead={dimensions.lead} />
        <Reveal className="mt-14 grid items-start gap-x-10 gap-y-8 md:grid-cols-2 xl:items-center xl:grid-cols-[1fr_31rem_1fr]">
          <div className="md:col-span-2 xl:order-2 xl:col-span-1">
            <Wheel active={active} onPick={setActive} />
          </div>
          <ol className="grid gap-8 xl:order-1 xl:gap-14">{[0, 1, 2].map((index) => item(index, 'left'))}</ol>
          <ol start={4} className="grid gap-8 xl:order-3 xl:gap-14">
            {[3, 4, 5].map((index) => item(index, 'right'))}
          </ol>
        </Reveal>
      </div>
    </section>
  );
}
