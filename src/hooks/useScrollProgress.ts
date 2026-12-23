import { type RefObject, useEffect } from 'react';
import { clamp } from '@/utils/helpers';

interface Options {
  /** Viewport fraction at which the element's top edge counts as progress 0. */
  start?: number;
  /** Viewport fraction at which its bottom edge counts as progress 1. */
  end?: number;
}

/**
 * Reports 0–1 as an element scrolls through the viewport. Calls back instead of
 * setting state, so progress can drive a CSS variable without re-rendering, and
 * listens only while the element is near the viewport.
 */
export function useScrollProgress(
  ref: RefObject<HTMLElement | null>,
  onProgress: (progress: number) => void,
  { start = 0.8, end = 0.6 }: Options = {},
) {
  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    let frame = 0;

    const measure = () => {
      frame = 0;
      const { top, height } = element.getBoundingClientRect();
      const from = window.innerHeight * start;
      const distance = height + from - window.innerHeight * end;
      onProgress(clamp((from - top) / distance));
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(measure);
    };
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) window.addEventListener('scroll', schedule, { passive: true });
        else window.removeEventListener('scroll', schedule);
        schedule();
      },
      { rootMargin: '10% 0px' },
    );
    observer.observe(element);

    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', schedule);
      cancelAnimationFrame(frame);
    };
  }, [ref, onProgress, start, end]);
}
