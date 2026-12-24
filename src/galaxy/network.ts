import { createRandom } from './formations';
import { type Program, layout } from './gl';
import type { Rgb } from './stage';

/** x, y, size, halo, red, green, blue. */
const POINT = 7;
/** Start x, y, colour, then end x, y, colour. */
const LINE = 10;
const MAX_LINES = 1600;
const COURIERS = 16;
/** Speed of the pulse that spreads when a section arrives, in pixels per second. */
const PULSE_SPEED = 1000;

/** A planet on screen, which the network links itself to. */
export interface Hub {
  x: number;
  y: number;
  radius: number;
  color: Rgb;
}
interface Frame {
  width: number;
  height: number;
  dpr: number;
  time: number;
  delta: number;
  still: boolean;
  /** In pixels; far off screen when there is no mouse. */
  pointer: { x: number; y: number };
  hubs: Hub[];
}

/**
 * The web of linked particles behind every page. It drifts slowly in place and
 * never follows the scroll. It reaches out to planets and the mouse pointer,
 * and each time a section arrives a pulse passes through it and recolours it.
 */
export function createNetwork(gl: WebGL2RenderingContext, dots: Program, lines: Program, color: Rgb) {
  const random = createRandom(23);
  let nodes = 0;
  let total = 0;
  let laidOut = '';
  let homeX = new Float32Array(0);
  let [homeY, x, y, phase, weight, flash, tint] = Array.from({ length: 7 }, () => new Float32Array(0));
  const pulse = { x: 0, y: 0, age: 1e3, color: [...color] as Rgb };
  const couriers = Array.from({ length: COURIERS }, () => ({ from: -1, to: -1, along: 1, rate: 0.45 + random() * 0.5 }));

  let pointData = new Float32Array(0);
  const lineData = new Float32Array(MAX_LINES * LINE);
  let pointCount = 0;
  let lineCount = 0;
  /** On phones the network always sits behind text, so it is drawn more softly. */
  let gain = 1;
  const pointBuffer = gl.createBuffer();
  const lineBuffer = gl.createBuffer();
  const pointArray = layout(gl, dots, pointBuffer, { aPosition: 2, aShape: 2, aColor: 3 });
  const lineArray = layout(gl, lines, lineBuffer, { aFrom: 2, aFromColor: 3, aTo: 2, aToColor: 3 }, true);

  /** Spread the nodes evenly, but not in rows. */
  const layOut = (width: number, height: number) => {
    gain = width < 768 ? 0.72 : 1;
    const cell = width < 768 ? 112 : 132;
    const columns = Math.ceil(width / cell) + 1;
    const rows = Math.ceil(height / cell) + 1;
    nodes = columns * rows;
    total = Math.round(nodes * 2.2);
    [homeX, homeY, x, y, phase, weight, flash] = Array.from({ length: 7 }, () => new Float32Array(total));
    tint = new Float32Array(total * 3);
    for (let i = 0; i < total; i++) {
      const linked = i < nodes;
      homeX[i] = linked ? ((i % columns) + (random() - 0.5) * 1.5) * (width / (columns - 1)) : random() * width;
      homeY[i] = linked ? (Math.floor(i / columns) + (random() - 0.5) * 1.5) * (height / (rows - 1)) : random() * height;
      phase[i] = random() * Math.PI * 2;
      weight[i] = random();
      tint.set(pulse.color, i * 3);
    }
    pointData = new Float32Array((total + COURIERS) * POINT);
    for (const courier of couriers) courier.from = courier.to = -1;
  };

  const point = (px: number, py: number, size: number, halo: number, r: number, g: number, b: number) => {
    const o = pointCount++ * POINT;
    pointData[o] = px;
    pointData[o + 1] = py;
    pointData[o + 2] = size;
    pointData[o + 3] = halo;
    pointData[o + 4] = r * gain;
    pointData[o + 5] = g * gain;
    pointData[o + 6] = b * gain;
  };
  const line = (ax: number, ay: number, bx: number, by: number, r: number, g: number, b: number, end = 1) => {
    if (lineCount >= MAX_LINES) return;
    const o = lineCount++ * LINE;
    r *= gain;
    g *= gain;
    b *= gain;
    lineData[o] = ax;
    lineData[o + 1] = ay;
    lineData[o + 2] = r;
    lineData[o + 3] = g;
    lineData[o + 4] = b;
    lineData[o + 5] = bx;
    lineData[o + 6] = by;
    lineData[o + 7] = r * end;
    lineData[o + 8] = g * end;
    lineData[o + 9] = b * end;
  };

  const update = ({ width, height, time, delta, still, pointer, hubs }: Frame) => {
    if (laidOut !== `${width}:${height}`) {
      laidOut = `${width}:${height}`;
      layOut(width, height);
    }
    pointCount = 0;
    lineCount = 0;
    pulse.age += delta;
    const front = still ? 1e6 : pulse.age * PULSE_SPEED;
    const ease = still ? 1 : 1 - Math.exp(-3.5 * delta);
    const strength = Math.max(0, 1 - pulse.age / 2);

    for (let i = 0; i < total; i++) {
      const p = phase[i];
      const px = homeX[i] + Math.sin(time * 0.17 + p) * 28 + Math.sin(time * 0.1 + p * 3) * 18;
      const py = homeY[i] + Math.cos(time * 0.14 + p * 2) * 28 + Math.cos(time * 0.11 + p) * 14;
      const dx = px - pulse.x;
      const dy = py - pulse.y;
      const distance = Math.hypot(dx, dy) || 1;
      const lit = strength && Math.exp(-(((front - distance) / 130) ** 2)) * strength;
      flash[i] = lit;
      // The pulse nudges each node outwards as it passes.
      x[i] = px + (dx / distance) * lit * 18;
      y[i] = py + (dy / distance) * lit * 18;
      const c = i * 3;
      if (front > distance) for (let k = 0; k < 3; k++) tint[c + k] += (pulse.color[k] - tint[c + k]) * ease;

      if (i < nodes) {
        const large = weight[i] > 0.86;
        const glow = (large ? 0.6 : 0.55) + lit;
        point(x[i], y[i], large ? 25 : 4.5 + weight[i] * 2, large ? 1 : 0, (tint[c] * 0.65 + 0.3) * glow, (tint[c + 1] * 0.65 + 0.3) * glow, (tint[c + 2] * 0.65 + 0.3) * glow);
      } else {
        const glow = (0.26 + 0.12 * Math.sin(time * 0.7 + p * 5)) * (0.4 + weight[i]) + lit * 0.5;
        point(x[i], y[i], 3.2, 0, (tint[c] + 0.25) * glow, (tint[c + 1] + 0.25) * glow, (tint[c + 2] + 0.25) * glow);
      }
    }

    const reach = width < 768 ? 146 : 176;
    for (let i = 0; i < nodes; i++) {
      const [r, g, b] = [tint[i * 3], tint[i * 3 + 1], tint[i * 3 + 2]];
      let made = 0;
      for (let j = i + 1; j < nodes && made < 5; j++) {
        const dx = x[i] - x[j];
        const dy = y[i] - y[j];
        if (Math.abs(dx) > reach || Math.abs(dy) > reach) continue;
        const distance = Math.hypot(dx, dy);
        if (distance > reach) continue;
        made++;
        const glow = Math.min(1, (1 - distance / reach) * 1.8) * (0.3 + Math.max(flash[i], flash[j]) * 0.6);
        line(x[i], y[i], x[j], y[j], r * glow, g * glow, b * glow);
      }
      const near = 1 - Math.hypot(x[i] - pointer.x, y[i] - pointer.y) / 220;
      if (near > 0) line(x[i], y[i], pointer.x, pointer.y, r * near * 0.8, g * near * 0.8, b * near * 0.8);
      for (const hub of hubs) {
        const dx = x[i] - hub.x;
        const dy = y[i] - hub.y;
        const distance = Math.hypot(dx, dy) || 1;
        const span = hub.radius + 150;
        if (distance > span || distance < hub.radius * 1.05) continue;
        const glow = Math.min(0.55, (1 - (distance - hub.radius) / 150) * 0.8);
        const rim = hub.radius / distance;
        line(x[i], y[i], hub.x + dx * rim, hub.y + dy * rim, hub.color[0] * glow, hub.color[1] * glow, hub.color[2] * glow, 1.3);
      }
    }

    // Signals hopping from node to node.
    if (still) return;
    for (const courier of couriers) {
      courier.along += delta * courier.rate;
      if (courier.along >= 1 || courier.from < 0) {
        const from = courier.to >= 0 ? courier.to : Math.floor(random() * nodes);
        let to = -1;
        for (let attempt = 0; attempt < 24 && to < 0; attempt++) {
          const j = Math.floor(random() * nodes);
          if (j !== from && j !== courier.from && Math.hypot(x[from] - x[j], y[from] - y[j]) < reach * 0.8) to = j;
        }
        courier.from = to < 0 ? -1 : from;
        courier.to = to;
        courier.along = 0;
      }
      if (courier.from < 0) continue;
      const { from, to, along } = courier;
      const glow = Math.sin(along * Math.PI);
      point(x[from] + (x[to] - x[from]) * along, y[from] + (y[to] - y[from]) * along, 6.5, 0, glow * 0.75, glow * 0.9, glow);
    }
  };

  return {
    /** Send a pulse out from here, leaving a new colour behind it. */
    pulse(px: number, py: number, next: Rgb) {
      Object.assign(pulse, { x: px, y: py, age: 0, color: next });
    },
    draw(frame: Frame) {
      update(frame);
      gl.useProgram(lines.handle);
      gl.uniform2f(lines.at.uView, frame.width, frame.height);
      gl.uniform1f(lines.at.uDpr, frame.dpr);
      gl.bindVertexArray(lineArray);
      gl.bindBuffer(gl.ARRAY_BUFFER, lineBuffer);
      gl.bufferData(gl.ARRAY_BUFFER, lineData.subarray(0, lineCount * LINE), gl.DYNAMIC_DRAW);
      gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, lineCount);

      gl.useProgram(dots.handle);
      gl.uniform2f(dots.at.uView, frame.width, frame.height);
      gl.uniform1f(dots.at.uDpr, frame.dpr);
      gl.bindVertexArray(pointArray);
      gl.bindBuffer(gl.ARRAY_BUFFER, pointBuffer);
      gl.bufferData(gl.ARRAY_BUFFER, pointData.subarray(0, pointCount * POINT), gl.DYNAMIC_DRAW);
      gl.drawArrays(gl.POINTS, 0, pointCount);
    },
  };
}
