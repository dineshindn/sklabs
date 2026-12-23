/**
 * Point clouds the galaxy's stars assemble into. Every shape sits in a unit
 * space of roughly -1..1 on each axis, y up, facing +z. They are generated the
 * first time they are needed and then kept.
 */
export type ShapeId =
  | 'galaxy'
  | 'ring'
  | 'star'
  | 'brain'
  | 'cubes'
  | 'shield'
  | 'ascent'
  | 'gears'
  | 'dna'
  | 'bag'
  | 'bank'
  | 'briefcase'
  | 'cap'
  | 'globe'
  | 'rocket'
  | 'wave'
  | 'L'
  | 'A'
  | 'B'
  | 'S';

export interface Formation {
  /** x, y, z per star. */
  points: Float32Array;
  /** Position on the three-stop colour ramp, 0..1. */
  tone: Float32Array;
  /** Index pairs drawn as links; signals travel along them. */
  edges?: Uint16Array;
}

type Point = [x: number, y: number, z: number, tone: number];
type Sampler = (random: () => number) => Point;

const TAU = Math.PI * 2;

/** Small deterministic generator, so a shape is identical on every visit. */
export function createRandom(seed: number) {
  let state = seed;
  return () => {
    state = (state * 16807) % 2147483647;
    return (state - 1) / 2147483646;
  };
}

const gauss = (random: () => number) => (random() + random() + random() + random() - 2) / 1.2;
const pick = <T>(list: readonly T[], random: () => number) => list[Math.min(list.length - 1, Math.floor(random() * list.length))];

/** Fill `count` stars from weighted samplers. */
function compose(count: number, parts: [weight: number, sampler: Sampler][], seed = 11): Formation {
  const random = createRandom(seed);
  const total = parts.reduce((sum, [weight]) => sum + weight, 0);
  const points = new Float32Array(count * 3);
  const tone = new Float32Array(count);
  let index = 0;
  let reached = 0;
  for (const [weight, sample] of parts) {
    reached += weight;
    const end = Math.round((reached / total) * count);
    for (; index < end; index++) {
      const [x, y, z, shade] = sample(random);
      points[index * 3] = x;
      points[index * 3 + 1] = y;
      points[index * 3 + 2] = z;
      tone[index] = shade;
    }
  }
  return { points, tone };
}

// Samplers -----------------------------------------------------------------

/** A box: `edge` is the share of stars that sit on its twelve edges. */
const box =
  (cx: number, cy: number, cz: number, w: number, h: number, d: number, tone = 0.5, edge = 0.65): Sampler =>
  (random) => {
    const u = random() * 2 - 1;
    const v = random() * 2 - 1;
    const side = random() < 0.5 ? -1 : 1;
    const other = random() < 0.5 ? -1 : 1;
    const onEdge = random() < edge;
    const axis = Math.floor(random() * 3);
    const p = axis === 0 ? [side, onEdge ? other : u, v] : axis === 1 ? [v, side, onEdge ? other : u] : [onEdge ? other : u, v, side];
    return [cx + (p[0] * w) / 2, cy + (p[1] * h) / 2, cz + (p[2] * d) / 2, onEdge ? tone + 0.25 : tone];
  };

/** Points along a line through 3D space. */
const curve =
  (path: (t: number) => [number, number, number], thickness: number, tone: number): Sampler =>
  (random) => {
    const [x, y, z] = path(random());
    return [x + gauss(random) * thickness, y + gauss(random) * thickness, z + gauss(random) * thickness, tone];
  };

const cylinder =
  (cx: number, bottom: number, cz: number, radius: number, height: number, tone: number, flutes = 0): Sampler =>
  (random) => {
    const turn = flutes ? (Math.floor(random() * flutes) / flutes) * TAU : random() * TAU;
    return [cx + Math.cos(turn) * radius, bottom + random() * height, cz + Math.sin(turn) * radius, tone];
  };

/** A flat outline pushed out along z: walls, plus lightly filled faces. */
const extrude =
  (outline: (t: number) => [number, number], depth: number, tone: number): Sampler =>
  (random) => {
    const [x, y] = outline(random());
    const z = random() < 0.55 ? (random() < 0.5 ? -1 : 1) : random() * 2 - 1;
    return [x, y, (z * depth) / 2, tone];
  };

const polygon = (corners: [number, number][]) => {
  const lengths = corners.map(([x, y], i) => {
    const [nx, ny] = corners[(i + 1) % corners.length];
    return Math.hypot(nx - x, ny - y);
  });
  const total = lengths.reduce((sum, length) => sum + length, 0);
  return (t: number): [number, number] => {
    let distance = t * total;
    let i = 0;
    while (i < lengths.length - 1 && distance > lengths[i]) distance -= lengths[i++];
    const [ax, ay] = corners[i];
    const [bx, by] = corners[(i + 1) % corners.length];
    const f = Math.min(1, distance / lengths[i]);
    return [ax + (bx - ax) * f, ay + (by - ay) * f];
  };
};

/** Link each of the first `nodes` stars to its nearest neighbours. */
function linkNeighbours({ points }: Formation, nodes: number, reach: number, perNode = 3) {
  const pairs: number[] = [];
  for (let i = 0; i < nodes; i++) {
    let made = 0;
    for (let j = i + 1; j < nodes && made < perNode; j++) {
      const distance = Math.hypot(points[i * 3] - points[j * 3], points[i * 3 + 1] - points[j * 3 + 1], points[i * 3 + 2] - points[j * 3 + 2]);
      if (distance < reach && distance > reach * 0.25) {
        pairs.push(i, j);
        made++;
      }
    }
  }
  return new Uint16Array(pairs);
}

// Shapes -------------------------------------------------------------------

/** Four arms, one for each pillar, around a warm core. */
const galaxy = (count: number) =>
  compose(count, [
    [
      0.2,
      (random) => {
        const r = Math.abs(gauss(random)) * 0.2;
        const turn = random() * TAU;
        const lift = gauss(random);
        return [Math.cos(turn) * r, lift * 0.1 * Math.exp(-r * 5), Math.sin(turn) * r, random() * 0.16];
      },
    ],
    [
      0.68,
      (random) => {
        const r = 0.1 + random() ** 0.72 * 0.95;
        const arm = Math.floor(random() * 4);
        const scatter = gauss(random) * (0.1 + 0.16 / (r + 0.35));
        const turn = (arm / 4) * TAU + Math.log(r + 0.12) * 2.5 + scatter;
        return [Math.cos(turn) * r, gauss(random) * 0.028, Math.sin(turn) * r, Math.min(1, 0.2 + r * 0.62 + (random() < 0.07 ? 0.4 : 0))];
      },
    ],
    [
      0.12,
      (random) => {
        const r = Math.sqrt(random()) * 1.15;
        const turn = random() * TAU;
        return [Math.cos(turn) * r, gauss(random) * 0.07, Math.sin(turn) * r, 0.55];
      },
    ],
  ]);

/** Planetary ring; the planet itself has a radius of 0.5 in this space. */
const ring = (count: number) =>
  compose(count, [
    [
      1,
      (random) => {
        let r = 0;
        do r = 0.66 + random() * 0.36;
        while (Math.abs(r - 0.845) < 0.018 || Math.abs(r - 0.745) < 0.007);
        const turn = random() * TAU;
        return [Math.cos(turn) * r, gauss(random) * 0.004, Math.sin(turn) * r, (r - 0.66) / 0.36];
      },
    ],
  ]);

/** The four-point star from the SK Labs logo. */
const star = (count: number) =>
  compose(count, [
    [
      1,
      (random) => {
        const v = [gauss(random), gauss(random), gauss(random)].map((n) => Math.sign(n) * Math.abs(n) ** 1.5);
        const power = 0.6;
        const norm = v.reduce((sum, n) => sum + Math.abs(n) ** power, 0) ** (-1 / power);
        const [x, y, z] = v.map((n) => n * norm);
        return [x, y, z, 0.1 + Math.hypot(x, y, z) * 0.85];
      },
    ],
  ]);

function brain(count: number) {
  const fold = (x: number, y: number, z: number) => Math.sin(11 * x + 4.5 * Math.sin(6.5 * y + 2 * z) + 3 * Math.sin(5 * z)) * Math.cos(5.5 * y + 3 * Math.sin(4 * x));
  const cortex: Sampler = (random) => {
    for (;;) {
      const v = [gauss(random), gauss(random), gauss(random)];
      const n = Math.hypot(...v) || 1;
      const [x, y, z] = v.map((c) => c / n);
      const crease = Math.abs(fold(x, y, z));
      // Stars gather on the ridges, which draws the folds.
      if (random() > 0.12 + crease * 1.25) continue;
      const side = random() < 0.5 ? -1 : 1;
      const swell = 1 - 0.1 * (1 - crease);
      const py = y * 0.7 * swell;
      return [x * 0.95 * swell - 0.02, (py < -0.22 ? -0.22 + (py + 0.22) * 0.45 : py) + 0.16, side * (0.055 + Math.abs(z) * 0.55 * swell), 0.25 + crease * 0.6];
    }
  };
  const shape = compose(count, [
    [0.84, cortex],
    [
      0.11,
      (random) => {
        const turn = random() * TAU;
        const rise = Math.round((random() * 2 - 1) * 7) / 7;
        const wide = Math.sqrt(1 - rise * rise * 0.9);
        return [-0.56 + Math.cos(turn) * 0.3 * wide, -0.36 + rise * 0.2, Math.sin(turn) * 0.42 * wide, 0.85];
      },
    ],
    [0.05, (random) => {
      const t = random();
      const turn = random() * TAU;
      return [-0.2 - t * 0.12 + Math.cos(turn) * 0.09, -0.24 - t * 0.55, Math.sin(turn) * 0.09, 0.3];
    }],
  ]);
  shape.edges = linkNeighbours(shape, Math.min(900, Math.floor(count * 0.2)), 0.17, 2);
  return shape;
}

/** A platform being assembled: most blocks in place, a few still arriving. */
function cubes(count: number) {
  const parts: [number, Sampler][] = [];
  const gap = 0.47;
  for (let x = -1; x <= 1; x++)
    for (let y = -1; y <= 1; y++)
      for (let z = -1; z <= 1; z++) {
        const key = (x + 1) * 9 + (y + 1) * 3 + z + 1;
        const away = [2, 8, 18, 24].includes(key) ? 1.5 : 1;
        if (key === 13) continue;
        parts.push([1, box(x * gap * away, y * gap * away, z * gap * away, 0.37, 0.37, 0.37, (key % 4) * 0.18, 0.78)]);
      }
  parts.push([2.4, box(0, 0, 0, 0.42, 0.42, 0.42, 0.75, 0.6)]);
  return compose(count, parts);
}

function shield(count: number) {
  const width = (y: number) => (y > 0.1 ? 0.72 : 0.72 * Math.sqrt(Math.max(0, 1 - ((0.1 - y) / 1.05) ** 1.7)));
  const top = (x: number) => 0.72 + 0.14 * (1 - Math.abs(x) / 0.72) ** 1.4;
  const dome = (x: number, y: number) => 0.3 * Math.max(0, 1 - (x / 0.8) ** 2 - (y / 1.15) ** 2);
  const rim = (t: number): [number, number] => {
    if (t < 0.3) {
      const x = -0.72 + (t / 0.3) * 1.44;
      return [x, top(x)];
    }
    const s = (t - 0.3) / 0.7;
    const y = s < 0.5 ? 0.72 - s * 2 * 1.67 : -0.95 + (s - 0.5) * 2 * 1.67;
    return [(s < 0.5 ? 1 : -1) * width(y), y];
  };
  const inside = (x: number, y: number) => Math.abs(x) < width(y) * 0.93 && y < top(x) - 0.06 && y > -0.92;
  const orbit = (tilt: number, radius: number) => (t: number): [number, number, number] => {
    const a = t * TAU;
    return [Math.cos(a) * radius, Math.sin(a) * radius * Math.sin(tilt), Math.sin(a) * radius * Math.cos(tilt)];
  };
  return compose(count, [
    [
      0.3,
      (random) => {
        const [x, y] = rim(random());
        return [x, y, (random() * 2 - 1) * 0.09, 0.95];
      },
    ],
    [
      0.4,
      (random) => {
        // Hexagonal plating.
        for (;;) {
          const size = 0.15;
          const q = Math.round((random() * 2 - 1) * 5);
          const r = Math.round((random() * 2 - 1) * 7);
          const hx = q * size * Math.sqrt(3) + (r % 2 ? (size * Math.sqrt(3)) / 2 : 0);
          const hy = r * size * 1.5;
          const [ex, ey] = polygon(Array.from({ length: 6 }, (_, i) => [hx + Math.sin((i / 6) * TAU) * size, hy + Math.cos((i / 6) * TAU) * size]))(random());
          if (!inside(ex, ey)) continue;
          return [ex, ey, (random() < 0.75 ? 1 : -1) * dome(ex, ey), 0.35];
        }
      },
    ],
    [
      0.14,
      (random) => {
        // Keyhole.
        const bow = random() < 0.6;
        const turn = random() * TAU;
        const r = Math.sqrt(random()) * 0.15;
        const drop = random();
        return bow ? [Math.cos(turn) * r, 0.14 + Math.sin(turn) * r, 0.36, 0.02] : [(random() * 2 - 1) * (0.05 + drop * 0.05), 0.04 - drop * 0.32, 0.36, 0.02];
      },
    ],
    [0.09, curve(orbit(0.35, 1.12), 0.006, 0.6)],
    [0.07, curve(orbit(-0.5, 1.24), 0.006, 0.6)],
  ]);
}

/** A spiral stair with a star at the top. */
function ascent(count: number) {
  const steps = 15;
  const parts: [number, Sampler][] = Array.from({ length: steps }, (_, i) => [
    1,
    (random: () => number): Point => {
      const f = i / (steps - 1);
      const from = 0.16;
      const to = 0.78 - f * 0.18;
      const r = random() < 0.35 ? (random() < 0.5 ? from : to) : from + random() * (to - from);
      const edge = random();
      const turn = f * TAU * 1.35 + (edge < 0.6 ? (random() < 0.5 ? 0 : 0.36) : random() * 0.36);
      return [Math.cos(turn) * r, -0.86 + f * 1.3 + (random() < 0.5 ? 0 : 0.055), Math.sin(turn) * r, 0.3 + f * 0.6];
    },
  ]);
  const top = star(700);
  return compose(count, [
    ...parts,
    [1.6, cylinder(0, -0.95, 0, 0.1, 1.45, 0.4, 10)],
    [
      2.6,
      (random) => {
        const i = Math.floor(random() * 700) * 3;
        return [top.points[i] * 0.34, 0.78 + top.points[i + 1] * 0.34, top.points[i + 2] * 0.34, 0.02];
      },
    ],
  ]);
}

function gears(count: number) {
  const gear = (cx: number, cy: number, radius: number, teeth: number, depth: number, turnBy: number, tone: number): [number, Sampler][] => {
    const outline = polygon(
      Array.from({ length: teeth * 4 }, (_, i) => {
        const phase = i % 4;
        const turn = ((Math.floor(i / 4) + [0.12, 0.2, 0.5, 0.58][phase]) / teeth) * TAU + turnBy;
        const r = radius * (phase === 1 || phase === 2 ? 1 : 0.8);
        return [cx + Math.cos(turn) * r, cy + Math.sin(turn) * r];
      }),
    );
    const circle = (r: number) => (t: number): [number, number] => [cx + Math.cos(t * TAU) * r, cy + Math.sin(t * TAU) * r];
    return [
      [radius * 5, extrude(outline, depth, tone + 0.35)],
      [radius * 2.4, extrude(circle(radius * 0.6), depth, tone + 0.2)],
      [radius * 1.8, extrude(circle(radius * 0.22), depth * 1.5, 0.05)],
      [
        radius * 2.2,
        (random) => {
          const spoke = (Math.floor(random() * 5) / 5) * TAU + turnBy;
          const r = radius * (0.24 + random() * 0.36);
          const off = (random() < 0.5 ? -1 : 1) * radius * 0.06;
          return [cx + Math.cos(spoke) * r - Math.sin(spoke) * off, cy + Math.sin(spoke) * r + Math.cos(spoke) * off, ((random() * 2 - 1) * depth) / 2, tone];
        },
      ],
    ];
  };
  return compose(count, [...gear(-0.3, -0.2, 0.68, 12, 0.24, 0, 0.35), ...gear(0.62, 0.44, 0.4, 8, 0.2, 0.32, 0.5), ...gear(0.55, -0.62, 0.27, 7, 0.16, 0.1, 0.2)]);
}

function dna(count: number) {
  const turns = 1.6;
  const strand = (phase: number) => (t: number): [number, number, number] => {
    const a = t * TAU * turns + phase;
    return [Math.cos(a) * 0.42, (t * 2 - 1) * 1.02, Math.sin(a) * 0.42];
  };
  const one = strand(0);
  const two = strand(Math.PI * 0.86);
  const rungs = 22;
  return compose(count, [
    [0.32, curve(one, 0.028, 0.9)],
    [0.32, curve(two, 0.028, 0.35)],
    [
      0.36,
      (random) => {
        const t = (Math.floor(random() * rungs) + 0.5) / rungs;
        const f = random();
        const a = one(t);
        const b = two(t);
        return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f, f < 0.5 ? 0.05 : 0.65];
      },
    ],
  ]);
}

function bag(count: number) {
  const taper: Sampler = (random) => {
    const [x, y, z, tone] = box(0, -0.2, 0, 1.24, 1.3, 0.62, 0.4, 0.62)(random);
    const pinch = 1 - (y + 0.85) * 0.1;
    return [x * pinch, y, z * pinch, tone];
  };
  const handle = (z: number) => (t: number): [number, number, number] => [Math.cos(t * Math.PI) * 0.3, 0.44 + Math.sin(t * Math.PI) * 0.46, z];
  const logo = star(500);
  return compose(count, [
    [0.66, taper],
    [0.1, curve(handle(0.27), 0.014, 0.95)],
    [0.08, curve(handle(-0.27), 0.014, 0.6)],
    [
      0.16,
      (random) => {
        const i = Math.floor(random() * 500) * 3;
        return [logo.points[i] * 0.36, -0.2 + logo.points[i + 1] * 0.36, 0.32, 0.02];
      },
    ],
  ]);
}

function bank(count: number) {
  const roof = polygon([
    [-1, 0.42],
    [0, 0.94],
    [1, 0.42],
  ]);
  const columns = [-0.76, -0.38, 0, 0.38, 0.76];
  return compose(count, [
    [0.16, extrude(roof, 0.72, 0.9)],
    [0.1, box(0, 0.36, 0, 2, 0.1, 0.76, 0.5, 0.8)],
    [
      0.42,
      (random) => {
        const front = random() < 0.68 ? 0.28 : -0.28;
        return cylinder(pick(columns, random), -0.6, front, 0.09, 0.9, 0.35, 12)(random);
      },
    ],
    [0.1, box(0, -0.65, 0, 1.96, 0.09, 0.8, 0.5, 0.8)],
    [0.1, box(0, -0.76, 0, 2.12, 0.1, 0.94, 0.4, 0.8)],
    [
      0.09,
      (random) => {
        const turn = random() * TAU;
        const r = random() < 0.6 ? 0.14 : Math.sqrt(random()) * 0.14;
        return [Math.cos(turn) * r, 0.62 + Math.sin(turn) * r, 0.37, 0.02];
      },
    ],
  ]);
}

const briefcase = (count: number) =>
  compose(count, [
    [0.6, box(0, -0.14, 0, 1.8, 1.16, 0.46, 0.4, 0.55)],
    [0.13, curve((t) => {
      const [x, y] = polygon([[-0.34, 0.44], [-0.34, 0.74], [0.34, 0.74], [0.34, 0.44]])(t * 0.735);
      return [x, y, 0];
    }, 0.02, 0.95)],
    [0.16, (random) => {
      const x = random() * 2 - 1;
      return [x * 0.9, -0.08 - 0.12 * (1 - x * x) + gauss(random) * 0.008, (random() < 0.75 ? 1 : -1) * 0.235, 0.85];
    }],
    [0.11, box(0, -0.2, 0.25, 0.2, 0.17, 0.06, 0, 0.3)],
  ]);

/** Mortarboard. */
const cap = (count: number) =>
  compose(count, [
    [
      0.5,
      (random) => {
        const [x, y, z, tone] = box(0, 0, 0, 1.36, 0.06, 1.36, 0.45, 0.55)(random);
        const c = Math.SQRT1_2;
        return [(x - z) * c, 0.3 + y, (x + z) * c, tone];
      },
    ],
    [
      0.3,
      (random) => {
        const turn = random() * TAU;
        const drop = random();
        const r = 0.5 + drop * 0.05;
        return [Math.cos(turn) * r, 0.25 - drop * (0.44 + 0.1 * Math.cos(turn * 2)), Math.sin(turn) * r, 0.35 + drop * 0.3];
      },
    ],
    [0.03, (random) => [gauss(random) * 0.05, 0.36, gauss(random) * 0.05, 0]],
    [0.07, curve((t) => (t < 0.55 ? [t * 1.25, 0.345, t * 1.25 * 0.35] : [0.6875 + 0.02, 0.345 - (t - 0.55) * 1.3, 0.24]), 0.008, 0.02)],
    [0.1, (random) => {
      const drop = random();
      return [0.707 + gauss(random) * (0.02 + drop * 0.04), -0.24 - drop * 0.26, 0.24 + gauss(random) * (0.02 + drop * 0.04), 0.02];
    }],
  ]);

function globe(count: number) {
  const random = createRandom(29);
  const direction = () => {
    const y = random() * 1.5 - 0.75;
    const turn = random() * TAU;
    const flat = Math.sqrt(1 - y * y);
    return [Math.cos(turn) * flat, y, Math.sin(turn) * flat];
  };
  const hubs = Array.from({ length: 16 }, direction);
  const routes = hubs.map((hub, i) => [hub, hubs[(i * 5 + 3) % hubs.length]]);
  const per = 26;
  const arc = (route: number, t: number): [number, number, number] => {
    const [a, b] = routes[route];
    const v = a.map((n, i) => n + (b[i] - n) * t);
    const n = Math.hypot(...v) || 1;
    const lift = 0.86 * (1 + 0.32 * Math.sin(t * Math.PI));
    return [(v[0] / n) * lift, (v[1] / n) * lift, (v[2] / n) * lift];
  };
  let placed = 0;
  const shape = compose(count, [
    [
      (routes.length * per) / count,
      () => {
        const route = Math.floor(placed / per) % routes.length;
        const t = (placed % per) / (per - 1);
        placed++;
        return [...arc(route, t), 0.95] as Point;
      },
    ],
    [
      0.62,
      (next) => {
        // Rows of dots along lines of latitude.
        const rise = (Math.round((next() * 2 - 1) * 13) / 13) * 0.985;
        const flat = Math.sqrt(1 - rise * rise);
        const around = Math.max(1, Math.round(flat * 74));
        const turn = (Math.floor(next() * around) / around) * TAU;
        return [Math.cos(turn) * flat * 0.86, rise * 0.86, Math.sin(turn) * flat * 0.86, 0.42];
      },
    ],
    [
      0.12,
      (next) => {
        const hub = pick(hubs, next);
        return [hub[0] * 0.86 + gauss(next) * 0.02, hub[1] * 0.86 + gauss(next) * 0.02, hub[2] * 0.86 + gauss(next) * 0.02, 0.02];
      },
    ],
    [0.14, curve((t) => [Math.cos(t * TAU) * 1.16, Math.sin(t * TAU) * 0.3, Math.sin(t * TAU) * 1.12], 0.007, 0.7)],
  ]);
  const edges: number[] = [];
  for (let route = 0; route < routes.length; route++) for (let i = 0; i < per - 1; i++) edges.push(route * per + i, route * per + i + 1);
  shape.edges = new Uint16Array(edges);
  return shape;
}

function rocket(count: number) {
  const radius = (y: number) => (y > 0.25 ? 0.27 * Math.sqrt(Math.max(0, 1 - ((y - 0.25) / 0.72) ** 1.8)) : 0.27 - 0.07 * ((0.25 - y) / 0.85) ** 2);
  return compose(count, [
    [
      0.5,
      (random) => {
        const y = -0.6 + random() * 1.57;
        const turn = random() * TAU;
        return [Math.cos(turn) * radius(y), y, Math.sin(turn) * radius(y), 0.45 + (y > 0.55 ? 0.5 : 0)];
      },
    ],
    [
      0.08,
      (random) => {
        const y = pick([-0.6, -0.34, 0.5], random);
        const turn = random() * TAU;
        return [Math.cos(turn) * radius(y) * 1.02, y, Math.sin(turn) * radius(y) * 1.02, 0.95];
      },
    ],
    [
      0.18,
      (random) => {
        const turn = (Math.floor(random() * 3) / 3) * TAU + 0.5;
        const t = random();
        const out = random() < 0.4 ? 1 : random();
        const r = 0.2 + out * 0.34 * t;
        return [Math.cos(turn) * r, -0.12 - t * 0.62 - out * t * 0.14, Math.sin(turn) * r, 0.8];
      },
    ],
    [
      0.08,
      (random) => {
        const turn = random() * TAU;
        return [Math.cos(turn) * 0.115, 0.26 + Math.sin(turn) * 0.115, 0.27, 0.98];
      },
    ],
    [
      0.16,
      (random) => {
        const t = random() ** 1.5;
        return [gauss(random) * 0.13 * (1 - t * 0.6), -0.68 - t * 0.62, gauss(random) * 0.13 * (1 - t * 0.6), t * 0.12];
      },
    ],
  ]);
}

/** A rolling sheet of signal. */
const wave = (count: number) =>
  compose(count, [
    [
      1,
      (random) => {
        const x = Math.round((random() * 2 - 1) * 46) / 46;
        const z = Math.round((random() * 2 - 1) * 26) / 26;
        const y = 0.17 * Math.sin(x * 4.2 + z * 2) + 0.1 * Math.sin(z * 5 - x * 2);
        return [x * 1.5, y, z, 0.45 + y * 2];
      },
    ],
  ]);

/** A capital letter with depth, traced from the site's own display font. */
function letter(character: string, count: number): Formation {
  const size = 160;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const context = canvas.getContext('2d', { willReadFrequently: true })!;
  context.font = `700 ${size * 1.02}px 'Funnel Display Variable', sans-serif`;
  context.textAlign = 'center';
  context.textBaseline = 'alphabetic';
  context.fillText(character, size / 2, size * 0.87);
  const { data } = context.getImageData(0, 0, size, size);
  const solid = (x: number, y: number) => x >= 0 && y >= 0 && x < size && y < size && data[(y * size + x) * 4 + 3] > 128;
  const edge: [number, number][] = [];
  const fill: [number, number][] = [];
  for (let y = 0; y < size; y++)
    for (let x = 0; x < size; x++) {
      if (!solid(x, y)) continue;
      const border = !solid(x - 1, y) || !solid(x + 1, y) || !solid(x, y - 1) || !solid(x, y + 1);
      (border ? edge : fill).push([x, y]);
    }
  if (!edge.length) return star(count);
  const place = ([x, y]: [number, number], z: number, tone: number, random: () => number): Point => [
    ((x + random()) / size - 0.5) * 2.1,
    (0.5 - (y + random()) / size) * 2.1,
    z,
    tone,
  ];
  const depth = 0.2;
  return compose(count, [
    [0.6, (random) => place(pick(edge, random), random() < 0.5 ? (random() < 0.5 ? depth : -depth) : (random() * 2 - 1) * depth, 0.9, random)],
    [0.4, (random) => place(pick(fill, random), random() < 0.7 ? depth : -depth, 0.35, random)],
  ]);
}

const shapes: Record<ShapeId, (count: number) => Formation> = {
  galaxy,
  ring,
  star,
  brain,
  cubes,
  shield,
  ascent,
  gears,
  dna,
  bag,
  bank,
  briefcase,
  cap,
  globe,
  rocket,
  wave,
  L: (count) => letter('L', count),
  A: (count) => letter('A', count),
  B: (count) => letter('B', count),
  S: (count) => letter('S', count),
};

const cache = new Map<string, Formation>();

export function getFormation(id: ShapeId, count: number): Formation {
  const key = `${id}:${count}`;
  let formation = cache.get(key);
  if (!formation) {
    formation = shapes[id](count);
    cache.set(key, formation);
  }
  return formation;
}
