import { type CSSProperties, type ElementType, type ReactNode, useEffect, useRef } from 'react';

let observer: IntersectionObserver | undefined;

/** One observer serves every Reveal on the page; each element is dropped once shown. */
function observeOnce(element: Element) {
  observer ??= new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        // Content already scrolled past must not stay hidden if the visitor jumps back up.
        if (!entry.isIntersecting && entry.boundingClientRect.top > 0) continue;
        entry.target.setAttribute('data-shown', '');
        observer?.unobserve(entry.target);
      }
    },
    { rootMargin: '0px 0px -8% 0px' },
  );
  observer.observe(element);
  return () => observer?.unobserve(element);
}

interface RevealProps {
  children: ReactNode;
  as?: ElementType;
  /** Milliseconds; use small multiples to stagger siblings. */
  delay?: number;
  /** `depth` tips a panel up out of the distance; `approach` grows a planet; `words` leaves it to WordRise. */
  effect?: 'rise' | 'depth' | 'approach' | 'words';
  className?: string;
}

/** Brings content in as it enters the viewport. Visible by default when JS is unavailable. */
export function Reveal({ children, as: Tag = 'div', delay = 0, effect = 'rise', className }: RevealProps) {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => (ref.current ? observeOnce(ref.current) : undefined), []);
  return (
    <Tag
      ref={ref}
      data-reveal={effect}
      className={className}
      style={delay ? ({ '--reveal-delay': `${delay}ms` } as CSSProperties) : undefined}
    >
      {children}
    </Tag>
  );
}
