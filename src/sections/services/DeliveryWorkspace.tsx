import { ChevronRight } from 'lucide-react';
import { useState } from 'react';
import type { Capability } from '@/types/service';
import { cx } from '@/utils/helpers';

const PHASES = ['Plan', 'Design', 'Build', 'Test', 'Release', 'Operate'];
/** Delivery phases each capability belongs to, in the order of the capability list. */
const COVERAGE = [[0], [1], [2], [2], [2], [1, 2], [3], [4], [5]];

/**
 * Capabilities as files in a workspace window. One is always open. Below lg the
 * open panel sits under its button; from lg up it fills the right-hand side.
 */
export function DeliveryWorkspace({ items }: { items: Capability[] }) {
  const [active, setActive] = useState(0);
  return (
    <div className="relative overflow-clip panel">
      <div aria-hidden className="flex items-center gap-2 border-b border-white/12 px-5 py-4">
        {[0, 1, 2].map((dot) => (
          <span key={dot} className="size-2.5 rounded-full bg-white/20" />
        ))}
        <span className="ml-3 text-sm text-text-soft">sk-labs / workspace</span>
      </div>
      <ul className="relative p-2 lg:min-h-[29.5rem] lg:p-3">
        {items.map((item, index) => {
          const open = index === active;
          const phases = COVERAGE[index] ?? [];
          return (
            <li key={item.title}>
              <h3 className="lg:w-[25rem]">
                <button
                  type="button"
                  aria-expanded={open}
                  aria-controls={`workspace-${index}`}
                  onClick={() => setActive(index)}
                  className={cx(
                    'flex min-h-12 w-full items-center gap-3 rounded-xl px-4 py-2.5 text-left font-medium transition-colors',
                    open ? 'bg-eng/15 text-white' : 'text-text-soft hover:bg-white/5 hover:text-white',
                  )}
                >
                  <ChevronRight aria-hidden className={cx('size-4 shrink-0 transition-transform duration-300', open && 'rotate-90 text-eng lg:rotate-0')} />
                  {item.title}
                </button>
              </h3>
              <div
                id={`workspace-${index}`}
                hidden={!open}
                className="panel-in px-4 pt-3 pb-6 lg:absolute lg:inset-y-0 lg:right-0 lg:left-[26.5rem] lg:border-l lg:border-white/12 lg:p-12"
              >
                <div className="flex h-full flex-col justify-between gap-8">
                  <div>
                    <p aria-hidden className="font-display hidden text-heading text-white lg:block">
                      {item.title}
                    </p>
                    <p className="max-w-[46ch] text-text-soft lg:mt-5 lg:text-lead">{item.description}</p>
                  </div>
                  <ol className="grid grid-cols-6 gap-1.5" aria-label="Delivery phases">
                    {PHASES.map((phase, phaseIndex) => {
                      const covered = phases.includes(phaseIndex);
                      return (
                        <li key={phase} className={cx('text-[0.75rem] font-medium sm:text-sm', covered ? 'text-white' : 'text-text-soft')}>
                          <span className={cx('mb-2.5 block h-1.5 rounded-full', covered ? 'bg-eng' : 'bg-white/12')} />
                          {phase}
                          {covered && <span className="sr-only"> (covered here)</span>}
                        </li>
                      );
                    })}
                  </ol>
                </div>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
