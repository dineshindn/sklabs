import { type CSSProperties, useState } from 'react';
import type { CapabilityGroup } from '@/types/service';
import { cx } from '@/utils/helpers';

/** Two learning tracks, each a flight of rising steps (a stepped list on small screens). */
export function LearningSteps({ groups }: { groups: CapabilityGroup[] }) {
  const [active, setActive] = useState(0);
  return (
    <div>
      <div className="grid grid-cols-2 gap-1 rounded-[1.9rem] border border-edge bg-ink-900/80 p-1.5 sm:inline-grid" role="group" aria-label="Choose a learning track">
        {groups.map((group, index) => (
          <button
            key={group.title}
            type="button"
            aria-pressed={index === active}
            onClick={() => setActive(index)}
            className={cx(
              'min-h-11 rounded-[1.4rem] px-3 text-sm leading-tight font-semibold transition-colors duration-300 sm:px-5 sm:text-base',
              index === active ? 'bg-aca text-ink-950' : 'text-aca hover:bg-white/10',
            )}
          >
            {group.title}
          </button>
        ))}
      </div>
      {groups.map((group, groupIndex) => (
        <ol
          key={group.title}
          hidden={groupIndex !== active}
          className={cx('mt-8 gap-1.5 xl:h-[34rem] xl:grid-cols-7 xl:items-end', groupIndex === active && 'grid')}
        >
          {group.items.map((item, index) => (
            <li
              key={item.title}
              className="step-rise rounded-2xl p-5 max-xl:ml-[calc(var(--step)*0.45rem)] xl:h-[calc(46%+var(--step)*9%)] xl:rounded-b-none xl:p-5"
              style={
                {
                  '--step': index,
                  background: `color-mix(in oklab, #0f7a5b ${20 + index * 11}%, var(--color-ink-900))`,
                } as CSSProperties
              }
            >
              <h3 className="font-title text-lg leading-tight xl:text-[1.12rem]">{item.title}</h3>
              <p className="mt-2 text-sm leading-snug">{item.description}</p>
            </li>
          ))}
        </ol>
      ))}
    </div>
  );
}
