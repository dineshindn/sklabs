import { clamp, lerp, round } from '@/utils/helpers';

/** Each node's place in the tangled business (from) and the connected one (to). */
const NODES = [
  { from: [250, 188], to: [260, 180] },
  { from: [96, 84], to: [260, 70] },
  { from: [402, 62], to: [355, 125] },
  { from: [158, 236], to: [355, 235] },
  { from: [446, 214], to: [260, 290] },
  { from: [60, 296], to: [165, 235] },
  { from: [330, 306], to: [165, 125] },
  { from: [196, 44], to: [260, 22] },
  { from: [322, 118], to: [440, 78] },
  { from: [120, 158], to: [440, 282] },
  { from: [392, 326], to: [260, 338] },
  { from: [226, 322], to: [80, 282] },
  { from: [474, 122], to: [80, 78] },
] as const;
/** Before: everything routes through one overloaded person, plus ad-hoc links. */
const TANGLED = [[0, 1], [0, 2], [0, 3], [0, 4], [0, 5], [0, 6], [0, 7], [0, 8], [0, 9], [0, 10], [0, 11], [0, 12], [1, 6], [2, 11], [5, 8], [9, 4], [7, 10], [3, 12]];
/** After: a shared core, a ring of connected functions, and a reach beyond it. */
const CONNECTED = [[0, 1], [0, 2], [0, 3], [0, 4], [0, 5], [0, 6], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 1], [1, 7], [2, 8], [3, 9], [4, 10], [5, 11], [6, 12]];

/** The operating model as a network that untangles as `amount` goes from 0 to 1. */
export function OperatingModel({ amount }: { amount: number }) {
  const eased = amount * amount * (3 - 2 * amount);
  const at = (index: number) => {
    const { from, to } = NODES[index];
    return [round(lerp(from[0], to[0], eased)), round(lerp(from[1], to[1], eased))];
  };
  const line = ([a, b]: number[]) => {
    const [x1, y1] = at(a);
    const [x2, y2] = at(b);
    return `M${x1} ${y1}L${x2} ${y2}`;
  };

  return (
    <svg aria-hidden viewBox="0 0 520 360" className="w-full" fill="none" strokeLinecap="round">
      <g stroke="#93a5c4" strokeWidth={1.5} strokeDasharray="3 6" opacity={round(clamp(1 - eased * 1.6))}>
        {TANGLED.map((edge) => (
          <path key={edge.join()} d={line(edge)} />
        ))}
      </g>
      <g stroke="var(--color-brand-soft)" strokeWidth={2} opacity={round(clamp(eased * 1.6 - 0.6))}>
        {CONNECTED.map((edge) => (
          <path key={edge.join()} d={line(edge)} />
        ))}
      </g>
      {NODES.map((_, index) => {
        const [x, y] = at(index);
        const core = index === 0;
        const outer = index > 6;
        const radius = core ? lerp(24, 30, eased) : outer ? lerp(9, 8, eased) : lerp(11, 16, eased);
        return (
          <g key={index}>
            <circle cx={x} cy={y} r={round(radius)} fill="var(--color-ink-950)" />
            <circle
              cx={x}
              cy={y}
              r={round(radius)}
              fill={`color-mix(in oklab, ${core ? 'var(--color-brand)' : outer ? 'var(--color-ice)' : 'var(--color-brand-soft)'} ${round(eased * 100)}%, #5c6b87)`}
            />
          </g>
        );
      })}
    </svg>
  );
}
