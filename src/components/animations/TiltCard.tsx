import type { PointerEvent, ReactNode } from 'react';
import { cx } from '@/utils/helpers';

const lean = (event: PointerEvent<HTMLDivElement>) => {
  if (event.pointerType !== 'mouse') return;
  const { style } = event.currentTarget;
  const box = event.currentTarget.getBoundingClientRect();
  const x = (event.clientX - box.left) / box.width;
  const y = (event.clientY - box.top) / box.height;
  style.setProperty('--tilt-x', `${((0.5 - y) * 9).toFixed(2)}deg`);
  style.setProperty('--tilt-y', `${((x - 0.5) * 11).toFixed(2)}deg`);
  style.setProperty('--light-x', `${(x * 100).toFixed(1)}%`);
  style.setProperty('--light-y', `${(y * 100).toFixed(1)}%`);
};
const settle = (event: PointerEvent<HTMLDivElement>) => {
  event.currentTarget.style.removeProperty('--tilt-x');
  event.currentTarget.style.removeProperty('--tilt-y');
};

/** Leans towards the pointer in 3D, with a light that follows it across the surface. */
export function TiltCard({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className={cx('tilt-card', className)} onPointerMove={lean} onPointerLeave={settle}>
      {children}
    </div>
  );
}
