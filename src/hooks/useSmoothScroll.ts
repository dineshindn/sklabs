import { useCallback } from 'react';

/** Scroll to an element by id. CSS decides whether it is smooth, so reduced motion is respected. */
export function useSmoothScroll() {
  return useCallback((id: string, focus?: string) => {
    document.getElementById(id)?.scrollIntoView();
    if (focus) document.getElementById(focus)?.focus({ preventScroll: true });
  }, []);
}
