import type { CSSProperties } from 'react';
import type { PillarId } from '@/types/service';
import { starPath } from './star';

/** An isometric block: top face centred on (x, y), `h` tall. */
function Block({ x, y, w, h, faint }: { x: number; y: number; w: number; h: number; faint?: boolean }) {
  const d = w / 2;
  return (
    <g strokeLinejoin="round" opacity={faint ? 0.55 : 1}>
      <path d={`M${x - w} ${y}V${y + h}L${x} ${y + d + h}V${y + d}Z`} fill="currentColor" fillOpacity={0.12} />
      <path d={`M${x + w} ${y}V${y + h}L${x} ${y + d + h}V${y + d}Z`} fill="currentColor" fillOpacity={0.24} />
      <path d={`M${x} ${y - d}L${x + w} ${y}L${x} ${y + d}L${x - w} ${y}Z`} fill="currentColor" fillOpacity={0.4} />
    </g>
  );
}

const float = (delay: string) => ({ '--float-delay': delay }) as CSSProperties;
const hexagon = (r: number) =>
  Array.from({ length: 6 }, (_, i) => {
    const angle = (Math.PI / 3) * i - Math.PI / 2;
    return `${(100 + r * Math.cos(angle)).toFixed(1)},${(100 + r * Math.sin(angle)).toFixed(1)}`;
  }).join(' ');

/** Stacked platform layers. */
const Engineering = () => (
  <>
    <Block x={100} y={138} w={70} h={12} faint />
    <g className="float-slow" style={float('-2s')}>
      <Block x={100} y={104} w={70} h={12} />
    </g>
    <g className="float-slow">
      <Block x={100} y={68} w={70} h={12} />
      <path d="M84 60l-16 8 16 8M116 60l16 8-16 8M106 56l-12 24" fill="none" strokeWidth={3} strokeLinecap="round" />
    </g>
  </>
);

const NODES = [
  [100, 28],
  [164, 64],
  [160, 138],
  [100, 172],
  [38, 140],
  [36, 62],
] as const;

/** A star at the centre of a working network. */
const Ai = () => (
  <>
    {NODES.map(([x, y], i) => {
      const [nx, ny] = NODES[(i + 1) % NODES.length];
      return (
        <g key={i} fill="none">
          <path d={`M${x} ${y}L${nx} ${ny}`} opacity={0.35} />
          <path d={`M${x} ${y}L100 100`} opacity={0.5} />
          <path
            d={`M${x} ${y}L100 100`}
            pathLength={1}
            className="pulse-line"
            strokeWidth={3}
            strokeLinecap="round"
            style={{ '--pulse-delay': `${-i * 0.7}s` } as CSSProperties}
          />
        </g>
      );
    })}
    {NODES.map(([x, y], i) => (
      <circle key={i} cx={x} cy={y} r={i % 2 ? 7 : 10} fill="var(--glyph-bg)" />
    ))}
    <path d={starPath(100, 100, 44)} fill="var(--glyph-bg)" />
    <path d={starPath(100, 100, 44)} fill="currentColor" fillOpacity={0.45} />
  </>
);

/** Nested shells around a protected core. */
const Security = () => (
  <>
    <polygon points={hexagon(84)} fill="none" opacity={0.35} />
    <g className="spin-slow" style={{ '--spin-time': '48s' } as CSSProperties}>
      <polygon points={hexagon(68)} fill="none" strokeWidth={3} strokeDasharray="46 22" />
    </g>
    <polygon points={hexagon(50)} fill="currentColor" fillOpacity={0.14} />
    <polygon points={hexagon(32)} fill="currentColor" fillOpacity={0.35} />
    <circle cx={100} cy={95} r={7} fill="var(--glyph-bg)" stroke="none" />
    <path d="M100 98v14" stroke="var(--glyph-bg)" strokeWidth={5} strokeLinecap="round" />
  </>
);

/** Steps that keep rising. */
const Academy = () => (
  <>
    <Block x={48} y={132} w={24} h={26} faint />
    <Block x={82} y={114} w={24} h={44} />
    <Block x={116} y={92} w={24} h={66} />
    <Block x={150} y={66} w={24} h={92} />
    <path className="float-slow" d={starPath(150, 30, 19)} fill="currentColor" fillOpacity={0.5} />
  </>
);

const glyphs: Record<PillarId, () => React.ReactNode> = {
  engineering: Engineering,
  ai: Ai,
  security: Security,
  academy: Academy,
};

/** Decorative emblem for a pillar. Set the colour with a text utility. */
export function PillarGlyph({ id, className, background = 'var(--color-ink-900)' }: { id: PillarId; className?: string; background?: string }) {
  const Glyph = glyphs[id];
  return (
    <svg
      viewBox="0 0 200 200"
      className={className}
      style={{ '--glyph-bg': background } as CSSProperties}
      stroke="currentColor"
      strokeWidth={2}
      aria-hidden
    >
      <Glyph />
    </svg>
  );
}
