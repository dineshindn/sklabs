import { type CSSProperties, useCallback, useRef } from 'react';
import { useScrollProgress } from '@/hooks/useScrollProgress';

/** Words darken in reading order as the paragraph moves up the screen. */
export function ScrollLitText({ text, className }: { text: string; className?: string }) {
  const ref = useRef<HTMLParagraphElement>(null);
  const words = text.split(' ');

  useScrollProgress(
    ref,
    useCallback((progress: number) => ref.current?.style.setProperty('--lit', String(progress)), []),
    { start: 0.85, end: 0.55 },
  );

  return (
    <p ref={ref} className={className} style={{ '--lit': 1, '--words': words.length + 3 } as CSSProperties}>
      {words.map((word, index) => (
        <span key={index} className="lit-word" style={{ '--word': index } as CSSProperties}>
          {word}{' '}
        </span>
      ))}
    </p>
  );
}
