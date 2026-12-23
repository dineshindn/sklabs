import { useSyncExternalStore } from 'react';
import { useMediaQuery } from './useMediaQuery';

let paused = false;
const listeners = new Set<() => void>();
const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};

/** The visitor's own choice, made with the footer button. Lasts until the page is reloaded. */
export const useMotionPaused = () =>
  useSyncExternalStore(
    subscribe,
    () => paused,
    () => false,
  );

export function toggleMotion() {
  paused = !paused;
  // Lets CSS stop its endless animations too.
  document.documentElement.classList.toggle('motion-paused', paused);
  listeners.forEach((listener) => listener());
}

/** True when the system asks for less motion or the visitor has paused it. */
export function useReducedMotion() {
  const system = useMediaQuery('(prefers-reduced-motion: reduce)');
  const byVisitor = useMotionPaused();
  return system || byVisitor;
}
