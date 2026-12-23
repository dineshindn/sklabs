import { type CSSProperties, lazy, type RefObject, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router';
import starPoster from '@/assets/images/hero-star.webp';
import { servicePath, services } from '@/content/services';
import { Formation, Planet } from '@/galaxy/anchors';
import { useInView } from '@/hooks/useInView';
import { useMediaQuery } from '@/hooks/useMediaQuery';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { useScrollProgress } from '@/hooks/useScrollProgress';
import { cx } from '@/utils/helpers';
import { supportsWebGL } from '@/utils/webgl';
import { SceneBoundary } from './SceneBoundary';

const HeroScene3D = lazy(() => import('@/components/three/HeroScene3D'));

/** Where each service's planet sits around the galaxy; closer in on phones, so labels stay on screen. */
const ORBIT = [
  { place: 'left-[37%] top-[15%]', size: 'size-14 lg:size-20' },
  { place: 'left-[79%] top-[20%] lg:left-[82%]', size: 'size-18 lg:size-28' },
  { place: 'left-[78%] top-[73%] lg:left-[84%]', size: 'size-13 lg:size-18' },
  { place: 'left-[30%] top-[82%] lg:left-[46%] lg:top-[85%] xl:left-[30%] xl:top-[82%]', size: 'size-15 lg:size-22' },
];

/** Waits until the browser is idle, so three.js never competes with first paint. */
function useIdle(enabled: boolean) {
  const [idle, setIdle] = useState(false);
  useEffect(() => {
    if (!enabled) return;
    if ('requestIdleCallback' in window) {
      const id = window.requestIdleCallback(() => setIdle(true), { timeout: 2500 });
      return () => window.cancelIdleCallback(id);
    }
    const id = setTimeout(() => setIdle(true), 600);
    return () => clearTimeout(id);
  }, [enabled]);
  return idle;
}

/**
 * The SK star at the heart of a four-armed galaxy, one planet per service. The
 * galaxy and planets come from the site-wide engine. The glass star is a still
 * image first; on larger screens the live three.js version fades in over it.
 */
export function HeroVisual({ heroRef }: { heroRef: RefObject<HTMLElement | null> }) {
  const { ref, inView } = useInView<HTMLDivElement>();
  const progress = useRef(0);
  const [ready, setReady] = useState(false);

  const largeScreen = useMediaQuery('(width >= 64rem)');
  const reducedMotion = useReducedMotion();
  const wantsScene = largeScreen && !reducedMotion;
  const idle = useIdle(wantsScene);
  const showScene = wantsScene && idle && supportsWebGL();

  useScrollProgress(
    heroRef,
    useCallback((value) => {
      progress.current = value;
    }, []),
    { start: 0, end: 0 },
  );
  const onReady = useCallback(() => setReady(true), []);
  const live = showScene && ready;

  return (
    <div ref={ref} className="relative size-full">
      <Formation shape="galaxy" colors="galaxy" tilt={0.62} roll={-0.3} scale={1.22} sun className="absolute inset-[4%]" />
      <div aria-hidden className="pointer-events-none absolute top-1/2 left-1/2 aspect-square w-[62%] max-w-[36rem] -translate-1/2">
        <img
          src={starPoster}
          alt=""
          width={640}
          height={640}
          fetchPriority="high"
          className={cx('float-slow size-full object-contain transition-opacity duration-1000', live && 'opacity-0')}
        />
        {showScene && (
          <SceneBoundary>
            <Suspense fallback={null}>
              <div className={cx('absolute inset-0 transition-opacity duration-1000', !live && 'opacity-0')}>
                <HeroScene3D progress={progress} eventSource={heroRef} active={inView} onReady={onReady} />
              </div>
            </Suspense>
          </SceneBoundary>
        )}
      </div>
      {/* Pointer shortcuts. The same links follow in the next section, so they stay out of the tab order. */}
      <div aria-hidden>
        {services.map((service, index) => (
          <Link
            key={service.id}
            to={servicePath(service)}
            tabIndex={-1}
            className={cx('group float-slow absolute flex flex-col items-center', ORBIT[index].place)}
            style={
              { translate: '-50% -50%', '--float-delay': `${-index * 1.9}s` } as CSSProperties
            }
          >
            <Planet
              world={service.id}
              className={cx('transition-transform duration-700 ease-out-expo group-hover:scale-125', ORBIT[index].size)}
            />
            <span className="mt-1 rounded-full bg-ink-950/80 px-2.5 py-0.5 text-sm font-semibold whitespace-nowrap text-text transition-colors group-hover:text-white">
              {service.pillar}
            </span>
          </Link>
        ))}
      </div>
    </div>
  );
}
