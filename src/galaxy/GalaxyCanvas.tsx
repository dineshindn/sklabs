import { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { cx } from '@/utils/helpers';

/**
 * The fixed backdrop behind every page. The engine loads when the browser is
 * idle; until then, and where WebGL is missing, the CSS sky underneath shows.
 */
export function GalaxyCanvas() {
  const still = useReducedMotion();
  const holder = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);
  /** Times the graphics driver has dropped the canvas. The CSS sky covers for it, and we try again twice. */
  const [losses, setLosses] = useState(0);

  useEffect(() => {
    let stop: (() => void) | undefined;
    let cancelled = false;
    if (losses > 2) return;
    // A canvas cannot be reused once its context is released, so each run gets its own.
    const canvas = document.createElement('canvas');
    canvas.className = 'size-full';
    holder.current?.append(canvas);
    const onLost = () => {
      if (!cancelled) setLosses((count) => count + 1);
    };
    canvas.addEventListener('webglcontextlost', onLost);

    const load = () =>
      import('./engine').then(({ startGalaxy }) => {
        if (!cancelled) stop = startGalaxy(canvas, { still, onReady: () => setReady(true) });
      });
    const idle = 'requestIdleCallback' in window ? window.requestIdleCallback(load, { timeout: 900 }) : undefined;
    const timer = idle === undefined ? setTimeout(load, 200) : undefined;

    return () => {
      cancelled = true;
      if (idle !== undefined) window.cancelIdleCallback(idle);
      clearTimeout(timer);
      stop?.();
      canvas.remove();
      setReady(false);
    };
  }, [still, losses]);

  return (
    <div aria-hidden className="sky pointer-events-none fixed inset-0 -z-10">
      <div ref={holder} className={cx('absolute inset-0 transition-opacity duration-1000', !ready && 'opacity-0')} />
    </div>
  );
}
