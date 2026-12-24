import { type ShapeId, createRandom, getFormation } from './formations';
import { type Program, layout } from './gl';
import type { FormationSpec } from './stage';

const SIGNALS = 26;

/** A shape as linked nodes with fine dust between them. */
interface Constellation {
  dots: WebGLVertexArrayObject;
  dotCount: number;
  links: WebGLVertexArrayObject;
  linkCount: number;
  signals: WebGLVertexArrayObject;
}

export interface Placement {
  spec: FormationSpec;
  shape: ShapeId;
  x: number;
  y: number;
  size: number;
  /** Seconds since it came into view. */
  age: number;
  /** 0 while it stays, rising to 1 as it breaks apart. */
  leaving: number;
  yaw: number;
  pitch: number;
}

function shuffle<T>(list: T[], random: () => number) {
  for (let i = list.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [list[i], list[j]] = [list[j], list[i]];
  }
  return list;
}

/** Points that are well spread over the shape: each is the one farthest from all chosen before it. */
function spread(points: Float32Array, from: number, wanted: number) {
  const chosen = [0];
  const nearest = new Float32Array(from).fill(Infinity);
  while (chosen.length < wanted) {
    const last = chosen[chosen.length - 1] * 3;
    let best = 0;
    for (let i = 0; i < from; i++) {
      const o = i * 3;
      const distance = (points[o] - points[last]) ** 2 + (points[o + 1] - points[last + 1]) ** 2 + (points[o + 2] - points[last + 2]) ** 2;
      if (distance < nearest[i]) nearest[i] = distance;
      if (nearest[i] > nearest[best]) best = i;
    }
    chosen.push(best);
  }
  return chosen;
}

/** Each node's closest neighbours, without repeats. Links much longer than usual for the shape are left out. */
function connect(points: Float32Array, nodes: number[], perNode: number) {
  const pairs = new Map<string, [number, number]>();
  const all = nodes.map((a) => {
    const ranked = nodes
      .filter((b) => b !== a)
      .map((b) => ({ b, distance: Math.hypot(points[a * 3] - points[b * 3], points[a * 3 + 1] - points[b * 3 + 1], points[a * 3 + 2] - points[b * 3 + 2]) }))
      .sort((m, n) => m.distance - n.distance);
    return { a, ranked: ranked.slice(0, perNode) };
  });
  const usual = all.map(({ ranked }) => ranked[0].distance).sort((m, n) => m - n)[nodes.length >> 1];
  for (const { a, ranked } of all) {
    for (const { b, distance } of ranked) if (distance < usual * 1.75) pairs.set(a < b ? `${a}:${b}` : `${b}:${a}`, [a, b]);
  }
  return [...pairs.values()];
}

/**
 * Draws formations. A shape's particles start scattered around its place and
 * fly together in turn, linking up as they settle. All of that happens in the
 * shaders, so a frame costs almost no script.
 */
export function createConstellations(gl: WebGL2RenderingContext, dots: Program, links: Program, small: boolean) {
  const dust = small ? 1500 : 2600;
  const nodeCount = small ? 130 : 210;
  const cache = new Map<ShapeId, Constellation>();

  const build = (shape: ShapeId): Constellation => {
    const { points: cloud, tone: cloudTone, wire } = getFormation(shape, dust);
    // A shape with its own frame brings its nodes; they follow the dust in the same arrays.
    const framed = wire?.nodes.length ?? 0;
    const count = dust + framed;
    const points = new Float32Array(count * 3);
    const tone = new Float32Array(count);
    points.set(cloud);
    tone.set(cloudTone);
    wire?.nodes.forEach(([px, py, pz, shade], i) => {
      points.set([px, py, pz], (dust + i) * 3);
      tone[dust + i] = shade;
    });
    const random = createRandom(31);
    // Where each particle waits before it flies in, and how long it waits.
    const seeds = new Float32Array(count * 4);
    for (let i = 0; i < count; i++) {
      const turn = random() * Math.PI * 2;
      const far = 1.05 + random() * 0.85;
      seeds.set([Math.cos(turn) * far, Math.sin(turn) * far, random() - 0.5, random()], i * 4);
    }
    let nodes: number[];
    let pairs: [number, number][];
    if (wire) {
      nodes = wire.nodes.map((_, i) => dust + i);
      pairs = wire.links.map(([a, b]) => [dust + a, dust + b]);
    } else {
      // Formations list their parts in order, so sample across all of them.
      const pool = shuffle(Array.from({ length: dust }, (_, i) => i), random).slice(0, 1100);
      const sample = new Float32Array(pool.length * 3);
      pool.forEach((id, i) => sample.set(points.subarray(id * 3, id * 3 + 3), i * 3));
      nodes = spread(sample, pool.length, nodeCount).map((i) => pool[i]);
      pairs = connect(points, nodes, 3);
    }
    const isNode = new Set(nodes);

    const dotData = new Float32Array(count * 10);
    for (let i = 0; i < count; i++) {
      const node = isNode.has(i);
      dotData.set(points.subarray(i * 3, i * 3 + 3), i * 10);
      dotData.set(seeds.subarray(i * 4, i * 4 + 4), i * 10 + 3);
      dotData.set([node ? 5.5 : 1.7 + random() * 0.9, node ? 1 : 0.5, tone[i]], i * 10 + 7);
    }
    const linkData = new Float32Array(pairs.length * 16);
    shuffle(pairs, random).forEach(([a, b], i) => {
      linkData.set(points.subarray(a * 3, a * 3 + 3), i * 16);
      linkData.set(seeds.subarray(a * 4, a * 4 + 4), i * 16 + 3);
      linkData.set(points.subarray(b * 3, b * 3 + 3), i * 16 + 7);
      linkData.set(seeds.subarray(b * 4, b * 4 + 4), i * 16 + 10);
      linkData.set([(tone[a] + tone[b]) / 2, random()], i * 16 + 14);
    });

    const upload = (data: Float32Array) => {
      const buffer = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
      gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
      return buffer;
    };
    const linkBuffer = upload(linkData);
    const ends = { aFrom: 3, aFromSeed: 4, aTo: 3, aToSeed: 4, aTone: 1, aPhase: 1 };
    return {
      dots: layout(gl, dots, upload(dotData), { aHome: 3, aSeed: 4, aLook: 3 }),
      dotCount: count,
      links: layout(gl, links, linkBuffer, ends, true),
      linkCount: pairs.length,
      signals: layout(gl, links, linkBuffer, ends),
    };
  };

  return {
    draw(placements: Placement[], view: { width: number; height: number; dpr: number; time: number; still: boolean }) {
      if (!placements.length) return;
      for (const program of [links, dots]) {
        const { at } = program;
        gl.useProgram(program.handle);
        gl.uniform2f(at.uView, view.width, view.height);
        gl.uniform1f(at.uDpr, view.dpr);
        gl.uniform1f(at.uTime, view.time);
        for (const { spec, shape, x, y, size, age, leaving, yaw, pitch } of placements) {
          let model = cache.get(shape);
          if (!model) cache.set(shape, (model = build(shape)));
          gl.uniform3f(at.uPlace, x, y, size);
          gl.uniform3f(at.uTurn, yaw, pitch, spec.roll);
          gl.uniform3f(at.uLife, age, leaving, spec.occlude);
          gl.uniform3fv(at.uRamp, spec.ramp.flat());
          if (program === dots) {
            gl.bindVertexArray(model.dots);
            gl.drawArrays(gl.POINTS, 0, model.dotCount);
            continue;
          }
          gl.uniform1f(at.uSignal, 0);
          gl.bindVertexArray(model.links);
          gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, model.linkCount);
          if (view.still) continue;
          gl.uniform1f(at.uSignal, 1);
          gl.bindVertexArray(model.signals);
          gl.drawArrays(gl.POINTS, 0, Math.min(SIGNALS, model.linkCount));
        }
      }
    },
  };
}
