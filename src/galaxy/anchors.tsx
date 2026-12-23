import { useEffect, useRef } from 'react';
import type { PillarId } from '@/types/service';
import { cx } from '@/utils/helpers';
import type { ShapeId } from './formations';
import { type RampId, ramps, worlds } from './palette';
import { type AnchorSpec, type Rgb, stage } from './stage';

function useAnchor(spec: AnchorSpec) {
  const ref = useRef<HTMLDivElement>(null);
  const key = JSON.stringify(spec);
  useEffect(() => (ref.current ? stage.add({ element: ref.current, spec: JSON.parse(key) as AnchorSpec }) : undefined), [key]);
  return ref;
}

interface FormationProps {
  shape: ShapeId;
  colors: RampId;
  tilt?: number;
  roll?: number;
  turn?: 'spin' | 'sway';
  scale?: number;
  occlude?: number;
  sun?: boolean;
  className?: string;
}

/** Reserves a place where the galaxy's stars assemble into `shape`. */
export function Formation({ shape, colors, tilt = 0.12, roll = 0, turn = 'spin', scale = 0.86, occlude = 0, sun = false, className }: FormationProps) {
  const ref = useAnchor({ kind: 'formation', shape, ramp: ramps[colors], tilt, roll, turn, scale, occlude, sun });
  return <div ref={ref} aria-hidden className={className} />;
}

/** Reserves a place where a service's planet is drawn. Size it with CSS; it fills the shorter side. */
export function Planet({ world, sun = [-0.7, 0.55, 0.45], className }: { world: PillarId; sun?: Rgb; className?: string }) {
  const ref = useAnchor({ kind: 'planet', ...worlds[world], sun });
  return <div ref={ref} aria-hidden className={className} />;
}

/** A planet with a ring of stars, front half passing before it and back half behind. */
export function RingedPlanet({ world, colors, className }: { world: PillarId; colors: RampId; className?: string }) {
  return (
    <div aria-hidden className={cx('relative aspect-square', className)}>
      <Planet world={world} className="absolute inset-[26%]" />
      <Formation shape="ring" colors={colors} tilt={0.42} roll={-0.32} scale={1} occlude={0.48} className="absolute inset-0" />
    </div>
  );
}
