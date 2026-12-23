import { useCallback, useRef, useState } from 'react';
import { about } from '@/content/homepage';
import { Formation } from '@/galaxy/anchors';
import type { ShapeId } from '@/galaxy/formations';
import { useScrollProgress } from '@/hooks/useScrollProgress';
import { cx } from '@/utils/helpers';

const { letters, title } = about.labs;
const COLORS = ['engineering', 'ai', 'security', 'academy'] as const;

/**
 * What each letter of LABS stands for. The stars spell the letter being read:
 * one large letter holds still beside the list from lg up, and each entry
 * carries its own below that.
 */
export function LabsLetters() {
  const list = useRef<HTMLUListElement>(null);
  const [active, setActive] = useState(0);
  useScrollProgress(
    list,
    useCallback((progress: number) => setActive(Math.min(letters.length - 1, Math.floor(progress * letters.length))), []),
    { start: 0.6, end: 0.45 },
  );

  return (
    <div className="grid gap-x-16 lg:grid-cols-2">
      <div className="max-lg:hidden">
        <Formation
          shape={letters[active].letter as ShapeId}
          colors={COLORS[active]}
          turn="sway"
          tilt={0.06}
          className="sticky top-[14svh] h-[72svh]"
        />
      </div>
      <div>
        <h3 className="font-title text-2xl text-white">
          LABS also spells out our focus: <span className="text-brand-soft">{title}</span>
        </h3>
        <ul ref={list} className="mt-6 lg:mt-[8svh]">
          {letters.map((item, index) => (
            <li key={item.letter} className="flex flex-col justify-center border-b border-edge py-10 last:border-0 lg:min-h-[46svh]">
              <Formation
                shape={item.letter as ShapeId}
                colors={COLORS[index]}
                turn="sway"
                tilt={0.06}
                className="h-[62vw] max-h-80 lg:hidden"
              />
              <p
                className={cx(
                  'font-display text-title text-white transition-[color] duration-500',
                  index !== active && 'lg:text-text-soft',
                )}
              >
                {item.word}
              </p>
              <p className="mt-3 max-w-[34ch] text-lead text-text-soft">{item.text}</p>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
