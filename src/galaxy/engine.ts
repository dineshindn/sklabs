import { type Formation, createRandom, getFormation } from './formations';
import * as source from './shaders';
import { type Anchor, type FormationSpec, type PlanetSpec, type Ramp, type Rgb, stage } from './stage';

const FIXED_STARS = 460;
const CLOUD_SIZE = 1024;
/** x, y, size, alpha, tone. */
const STRIDE = 5;
/** Share of stars that carry signals along a shape's links. */
const COURIERS = 0.03;
const INK: Rgb = [0.016, 0.024, 0.066];
const IDLE_RAMP: Ramp = [
  [1, 0.86, 0.66],
  [0.38, 0.58, 1],
  [0.7, 0.8, 1],
];

type Uniforms = Record<string, WebGLUniformLocation | null>;
interface Program {
  use: () => void;
  at: Uniforms;
  handle: WebGLProgram;
}

interface Options {
  /** One still frame per change, with nothing moving by itself. */
  still: boolean;
  onReady: () => void;
}

/** Groups of stars sharing an easing rate and a twinkle. Must be a power of two. */
const GROUPS = 128;

const damp = (rate: number, delta: number) => 1 - Math.exp(-rate * delta);

/**
 * Draws the whole site's backdrop on one fixed canvas: nebula, fixed stars,
 * planets, and one swarm of stars that assembles over whichever formation
 * anchor is nearest the middle of the screen.
 *
 * Star positions are integrated on the CPU, so a formation can be interrupted at
 * any point and still move smoothly. Each star belongs to one of a few groups
 * that share an easing rate and a twinkle, worked out once per frame.
 */
export function startGalaxy(canvas: HTMLCanvasElement, { still, onReady }: Options): () => void {
  const gl = canvas.getContext('webgl2', {
    alpha: false,
    antialias: false,
    depth: false,
    powerPreference: 'high-performance',
    // Without a real GPU the CSS sky is the better experience.
    failIfMajorPerformanceCaveat: true,
  });
  if (!gl) return () => {};
  const parallel = gl.getExtension('KHR_parallel_shader_compile');

  const link = ({ vertex, fragment }: { vertex: string; fragment: string }) => {
    const handle = gl.createProgram();
    for (const [type, code] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]] as const) {
      const shader = gl.createShader(type)!;
      gl.shaderSource(shader, code);
      gl.compileShader(shader);
      gl.attachShader(handle, shader);
    }
    gl.linkProgram(handle);
    return handle;
  };
  const handles = { clouds: link(source.clouds), backdrop: link(source.backdrop), stars: link(source.stars), particles: link(source.particles), planet: link(source.planet) };
  const describe = (handle: WebGLProgram): Program => {
    const at: Uniforms = {};
    const total: number = gl.getProgramParameter(handle, gl.ACTIVE_UNIFORMS) ?? 0;
    for (let i = 0; i < total; i++) {
      const name = gl.getActiveUniform(handle, i)!.name;
      at[name.replace('[0]', '')] = gl.getUniformLocation(handle, name);
    }
    return { handle, at, use: () => gl.useProgram(handle) };
  };

  let disposed = false;
  let frame = 0;
  let stopRendering = () => {};

  // Everything below runs once the driver has finished compiling, off the main thread where it can.
  const begin = () => {
    const programs = Object.fromEntries(Object.entries(handles).map(([name, handle]) => [name, describe(handle)])) as Record<keyof typeof handles, Program>;
    if (import.meta.env.DEV)
      for (const [name, handle] of Object.entries(handles))
        if (!gl.getProgramParameter(handle, gl.LINK_STATUS)) console.error(`Galaxy shader "${name}" failed:`, gl.getProgramInfoLog(handle), gl.getAttachedShaders(handle)?.map((shader) => gl.getShaderInfoLog(shader)));

    const small = window.innerWidth < 768;
    const count = small ? 5000 : 10000;
    const couriers = Math.floor(count * COURIERS);

    // Cloud texture -----------------------------------------------------------
    const texture = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, CLOUD_SIZE, CLOUD_SIZE, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.MIRRORED_REPEAT);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.MIRRORED_REPEAT);
    const target = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, target);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, texture, 0);
    gl.viewport(0, 0, CLOUD_SIZE, CLOUD_SIZE);
    const empty = gl.createVertexArray();
    gl.bindVertexArray(empty);
    programs.clouds.use();
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.generateMipmap(gl.TEXTURE_2D);

    // Fixed stars -------------------------------------------------------------
    const random = createRandom(5);
    const starData = new Float32Array(FIXED_STARS * 8);
    for (let i = 0; i < FIXED_STARS; i++) {
      const [x, y, depth] = [random(), random(), 0.15 + random() ** 2.4 * 0.85];
      starData.set([x, y, depth, 0, x, y, depth, 1], i * 8);
    }
    const starArray = gl.createVertexArray();
    gl.bindVertexArray(starArray);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, starData, gl.STATIC_DRAW);
    const attribute = (program: Program, name: string, size: number, stride: number, offset: number) => {
      const location = gl.getAttribLocation(program.handle, name);
      gl.enableVertexAttribArray(location);
      gl.vertexAttribPointer(location, size, gl.FLOAT, false, stride * 4, offset * 4);
    };
    // Points read only the first vertex of each pair; streaks read both.
    const pointArray = gl.createVertexArray();
    attribute(programs.stars, 'aStar', 3, 4, 0);
    attribute(programs.stars, 'aEnd', 1, 4, 3);
    gl.bindVertexArray(pointArray);
    attribute(programs.stars, 'aStar', 3, 8, 0);
    attribute(programs.stars, 'aEnd', 1, 8, 3);

    // The swarm ---------------------------------------------------------------
    const look = new Float32Array(count * STRIDE);
    const x = new Float32Array(count);
    const y = new Float32Array(count);
    const z = new Float32Array(count);
    const glow = new Float32Array(count);
    const rate = new Float32Array(count);
    const phase = new Float32Array(count);
    const homeX = new Float32Array(count);
    const homeY = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      homeX[i] = random();
      homeY[i] = random();
      phase[i] = random() * Math.PI * 2;
      rate[i] = 1.7 + (((i * 53) % GROUPS) / GROUPS) * 3.2;
      x[i] = homeX[i] * window.innerWidth;
      y[i] = homeY[i] * window.innerHeight;
    }
    const easeTable = new Float32Array(GROUPS);
    const twinkleTable = new Float32Array(GROUPS);
    const swarmArray = gl.createVertexArray();
    gl.bindVertexArray(swarmArray);
    const swarmBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, swarmBuffer);
    gl.bufferData(gl.ARRAY_BUFFER, look.byteLength, gl.DYNAMIC_DRAW);
    attribute(programs.particles, 'aPosition', 2, STRIDE, 0);
    attribute(programs.particles, 'aLook', 3, STRIDE, 2);
    const linkBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, linkBuffer);

    // State -------------------------------------------------------------------
    let width = 0;
    let height = 0;
    let dpr = 1;
    let quality = Math.min(window.devicePixelRatio || 1, 1.5);
    let scroll = window.scrollY;
    let speed = 0;
    let time = 0;
    let last = performance.now();
    let active: Anchor | null = null;
    let formation: Formation | null = null;
    let age = 0;
    let centreX = 0;
    let centreY = 0;
    let links = 0;
    let settled = 0;
    const pointer = { x: 0, y: 0, easedX: 0, easedY: 0 };
    const ramp = IDLE_RAMP.map((stop) => [...stop]) as Ramp;
    const tint: [Rgb, Rgb] = [[0.1, 0.3, 1], [0.35, 0.2, 0.9]];
    const aura = { x: 0, y: 0, radius: 1, strength: 0, sun: 0 };
    let slow = 0;
    let sampled = 0;

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = quality;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      if (still) queue();
    };

    /** The formation anchor closest to the middle of the screen, favouring the current one. */
    const choose = () => {
      let best: Anchor | null = null;
      let bestScore = 0;
      let bestRect: DOMRect | null = null;
      for (const anchor of stage.anchors) {
        if (anchor.spec.kind !== 'formation') continue;
        const rect = anchor.element.getBoundingClientRect();
        if (!rect.width || rect.bottom < 0 || rect.top > height) continue;
        const distance = Math.abs(rect.top + rect.height / 2 - height * 0.5) / height;
        const score = 1.4 - distance + (anchor === active ? 0.16 : 0);
        if (score > bestScore) [best, bestScore, bestRect] = [anchor, score, rect];
      }
      return { anchor: best, rect: bestRect };
    };

    const updateSwarm = (delta: number) => {
      const { anchor, rect } = choose();
      const spec = anchor?.spec as FormationSpec | undefined;
      const next = spec ? getFormation(spec.shape, count) : null;
      if (next !== formation || anchor !== active) {
        formation = next;
        active = anchor;
        age = 0;
        links = next?.edges?.length ?? 0;
        if (next?.edges) gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, next.edges, gl.STATIC_DRAW);
        if (rect) {
          centreX = rect.left + rect.width / 2;
          centreY = rect.top + rect.height / 2;
        }
      }
      age += delta;
      settled = still ? 1 : Math.min(1, Math.max(0, (age - 0.7) / 1.4));

      const goal = spec?.ramp ?? IDLE_RAMP;
      const blend = still ? 1 : damp(2.4, delta);
      for (let s = 0; s < 3; s++) for (let c = 0; c < 3; c++) ramp[s][c] += (goal[s][c] - ramp[s][c]) * blend;
      for (let c = 0; c < 3; c++) {
        tint[0][c] += (goal[1][c] - tint[0][c]) * blend * 0.6;
        tint[1][c] += (goal[2][c] * 0.7 + (c === 2 ? 0.3 : 0.05) - tint[1][c]) * blend * 0.6;
      }

      aura.strength += ((spec ? 1 : 0) - aura.strength) * blend;
      aura.sun += ((spec?.sun ? 1 : 0) - aura.sun) * blend;
      if (rect && spec) {
        aura.x = rect.left + rect.width / 2;
        aura.y = rect.top + rect.height / 2;
        aura.radius = Math.min(rect.width, rect.height) * 0.5 * spec.scale;
      }

      if (!formation || !rect || !spec) {
        // Between formations the swarm spreads out and dims behind the text.
        const ease = still ? 1 : damp(1.5, delta);
        for (let i = 0, o = 0; i < count; i++, o += STRIDE) {
          const depth = 0.3 + rate[i] * 0.18;
          y[i] -= still ? 0 : speed * depth * 0.4;
          x[i] += (homeX[i] * width - x[i]) * ease;
          y[i] += (homeY[i] * height - y[i]) * ease;
          z[i] += (0 - z[i]) * ease;
          glow[i] += ((i % 5 === 0 ? 0.2 : 0) - glow[i]) * ease;
          look[o] = x[i];
          look[o + 1] = y[i];
          look[o + 2] = 1.4;
          look[o + 3] = glow[i];
          look[o + 4] = 0.75;
        }
        return;
      }

      // Stars keep their place on the page while it scrolls, then ease into the shape.
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const moveX = cx - centreX;
      const moveY = cy - centreY;
      centreX = cx;
      centreY = cy;
      const size = (Math.min(rect.width, rect.height) / 2) * spec.scale;
      const { points, tone, edges } = formation;
      const swing = spec.turn === 'spin' ? time * 0.22 : Math.sin(time * 0.45) * 0.55;
      const yaw = swing + pointer.easedX * 0.35;
      const pitch = spec.tilt + pointer.easedY * 0.16;
      const [sinY, cosY] = [Math.sin(yaw), Math.cos(yaw)];
      const [sinX, cosX] = [Math.sin(pitch), Math.cos(pitch)];
      const [sinZ, cosZ] = [Math.sin(spec.roll), Math.cos(spec.roll)];
      const firm = 1 + settled * settled * 7;
      const burst = still ? 0 : 70 * Math.exp(-age * 2.6);
      const occludeSquared = (size * spec.occlude) ** 2;
      const density = Math.min(1.25, 0.72 + 110 / size);

      const glowEase = still ? 1 : damp(5, delta);
      for (let g = 0; g < GROUPS; g++) {
        const groupRate = 1.7 + (g / GROUPS) * 3.2;
        easeTable[g] = still ? 1 : damp(groupRate * firm, delta);
        twinkleTable[g] = still ? 1 : 0.82 + 0.18 * Math.sin(time * groupRate + g * 2.4);
      }

      for (let i = 0, p = 0, o = 0; i < count; i++, p += 3, o += STRIDE) {
        const group = (i * 53) & (GROUPS - 1);
        let px = points[p];
        let py = points[p + 1];
        let pz = points[p + 2];
        let courier = false;
        if (edges && i >= count - couriers) {
          const trip = time * 0.55 + phase[i];
          const leg = Math.floor(trip);
          const f = trip - leg;
          const pair = ((i * 7919 + leg * 104729) % (edges.length / 2)) * 2;
          const a = edges[pair] * 3;
          const b = edges[pair + 1] * 3;
          px = points[a] + (points[b] - points[a]) * f;
          py = points[a + 1] + (points[b + 1] - points[a + 1]) * f;
          pz = points[a + 2] + (points[b + 2] - points[a + 2]) * f;
          courier = true;
        }
        const rx = px * cosY + pz * sinY;
        const rz = pz * cosY - px * sinY;
        const ty = py * cosX - rz * sinX;
        const tz = rz * cosX + py * sinX;
        const tx = rx * cosZ - ty * sinZ;
        const tu = ty * cosZ + rx * sinZ;
        const depth = 3.6 / (3.6 - tz);
        let goalX = cx + tx * size * depth;
        let goalY = cy - tu * size * depth;
        if (burst > 0.5) {
          goalX += Math.sin(phase[i] * 3 + age * 2) * burst * rate[i] * 0.5;
          goalY += Math.cos(phase[i] * 5 + age * 2) * burst * rate[i] * 0.5;
        }
        const ease = courier && settled > 0.5 ? 1 : easeTable[group];
        x[i] += moveX;
        y[i] += moveY;
        x[i] += (goalX - x[i]) * ease;
        y[i] += (goalY - y[i]) * ease;
        z[i] += (tz - z[i]) * ease;

        let shine = 0.54 + z[i] * 0.4;
        if (occludeSquared && z[i] < 0 && (x[i] - cx) ** 2 + (y[i] - cy) ** 2 < occludeSquared) shine = 0;
        if (courier) shine = 1;
        else shine *= twinkleTable[group];
        glow[i] += (shine - glow[i]) * glowEase;
        look[o] = x[i];
        look[o + 1] = y[i];
        look[o + 2] = (courier ? 5 : 1.7 + rate[i] * 0.34) * depth * density;
        look[o + 3] = Math.max(0, glow[i]);
        look[o + 4] = courier ? 0 : tone[i];
      }
    };

    const drawPlanet = (element: HTMLElement, spec: PlanetSpec) => {
      const rect = element.getBoundingClientRect();
      const radius = Math.min(rect.width, rect.height) / 2;
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      if (radius < 2 || cy + radius * 1.4 < 0 || cy - radius * 1.4 > height || cx + radius * 1.4 < 0 || cx - radius * 1.4 > width) return;
      const { at } = programs.planet;
      const [sx, sy, sz] = spec.sun;
      const n = Math.hypot(sx, sy, sz);
      gl.uniform2f(at.uCentre, cx, cy);
      gl.uniform1f(at.uRadius, radius);
      gl.uniform1f(at.uTurn, time * 0.05 + spec.surface * 1.7);
      gl.uniform1i(at.uSurface, spec.surface);
      gl.uniform3fv(at.uDark, spec.dark);
      gl.uniform3fv(at.uLight, spec.light);
      gl.uniform3fv(at.uGlow, spec.glow);
      gl.uniform3f(at.uSun, sx / n, sy / n, sz / n);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    };

    const draw = () => {
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.disable(gl.BLEND);
      gl.bindVertexArray(empty);
      programs.backdrop.use();
      gl.uniform2f(programs.backdrop.at.uView, width, height);
      gl.uniform1f(programs.backdrop.at.uScroll, scroll);
      gl.uniform3fv(programs.backdrop.at.uInk, INK);
      gl.uniform3fv(programs.backdrop.at.uTintA, tint[0]);
      gl.uniform3fv(programs.backdrop.at.uTintB, tint[1]);
      gl.uniform4f(programs.backdrop.at.uAura, aura.x, aura.y, aura.radius, aura.strength);
      gl.uniform3fv(programs.backdrop.at.uAuraColor, ramp[1]);
      gl.uniform3fv(programs.backdrop.at.uSunColor, ramp[0]);
      gl.uniform1f(programs.backdrop.at.uSun, aura.sun);
      gl.drawArrays(gl.TRIANGLES, 0, 3);

      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      const stars = programs.stars;
      stars.use();
      gl.uniform2f(stars.at.uView, width, height);
      gl.uniform1f(stars.at.uScroll, scroll);
      gl.uniform1f(stars.at.uTime, time);
      gl.uniform1f(stars.at.uDpr, dpr);
      gl.uniform1f(stars.at.uSpeed, Math.max(-140, Math.min(140, speed * 2.4)));
      gl.bindVertexArray(pointArray);
      gl.drawArrays(gl.POINTS, 0, FIXED_STARS);
      if (Math.abs(speed) > 3) {
        gl.bindVertexArray(starArray);
        gl.drawArrays(gl.LINES, 0, FIXED_STARS * 2);
      }

      const planets = [...stage.anchors].filter((anchor) => anchor.spec.kind === 'planet');
      if (planets.length) {
        gl.bindVertexArray(empty);
        programs.planet.use();
        gl.uniform2f(programs.planet.at.uView, width, height);
        for (const { element, spec } of planets) drawPlanet(element, spec as PlanetSpec);
      }

      const { particles } = programs;
      gl.bindVertexArray(swarmArray);
      gl.bindBuffer(gl.ARRAY_BUFFER, swarmBuffer);
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, look);
      particles.use();
      gl.uniform2f(particles.at.uView, width, height);
      gl.uniform1f(particles.at.uDpr, dpr);
      gl.uniform3fv(particles.at.uRamp, ramp.flat());
      if (links && settled > 0.02) {
        gl.uniform1f(particles.at.uSoft, 0);
        gl.uniform1f(particles.at.uLink, settled * 0.42);
        gl.drawElements(gl.LINES, links, gl.UNSIGNED_SHORT, 0);
      }
      gl.uniform1f(particles.at.uSoft, 1);
      gl.uniform1f(particles.at.uLink, 1);
      gl.drawArrays(gl.POINTS, 0, count);
    };

    const tick = (now: number) => {
      frame = 0;
      const elapsed = (now - last) / 1000;
      const delta = Math.min(elapsed, 0.05);
      last = now;
      const nextScroll = window.scrollY;
      speed = still ? 0 : speed * 0.7 + (nextScroll - scroll) * 0.3;
      scroll = nextScroll;
      if (!still) time += delta;
      pointer.easedX += (pointer.x - pointer.easedX) * damp(3, delta);
      pointer.easedY += (pointer.y - pointer.easedY) * damp(3, delta);
      gl.bindVertexArray(swarmArray);
      updateSwarm(delta);
      draw();
      if (still) return;

      // Lower the resolution, one step at a time, on machines that cannot keep up.
      if (elapsed < 0.2 && ++sampled > 30) {
        slow += elapsed;
        if (sampled === 100) {
          if (slow / 70 > 1 / 42 && quality > 0.7) {
            quality = quality > 1 ? 1 : 0.7;
            resize();
          }
          slow = 0;
          sampled = 0;
        }
      }
      queue();
    };
    const queue = () => {
      if (!frame && !disposed && !document.hidden) frame = requestAnimationFrame(tick);
    };

    const onPointer = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse') return;
      pointer.x = (event.clientX / width) * 2 - 1;
      pointer.y = (event.clientY / height) * 2 - 1;
    };
    const onVisible = () => {
      last = performance.now();
      queue();
    };
    window.addEventListener('resize', resize);
    document.addEventListener('visibilitychange', onVisible);
    if (still) window.addEventListener('scroll', queue, { passive: true });
    else window.addEventListener('pointermove', onPointer, { passive: true });
    const unsubscribe = stage.subscribe(queue);
    resize();
    queue();
    onReady();

    stopRendering = () => {
      window.removeEventListener('resize', resize);
      window.removeEventListener('scroll', queue);
      window.removeEventListener('pointermove', onPointer);
      document.removeEventListener('visibilitychange', onVisible);
      unsubscribe();
    };
  };

  const waitForShaders = () => {
    frame = 0;
    if (disposed) return;
    const done = !parallel || Object.values(handles).every((handle) => gl.getProgramParameter(handle, parallel.COMPLETION_STATUS_KHR));
    if (done) begin();
    else frame = requestAnimationFrame(waitForShaders);
  };
  waitForShaders();

  return () => {
    disposed = true;
    cancelAnimationFrame(frame);
    stopRendering();
    gl.getExtension('WEBGL_lose_context')?.loseContext();
  };
}
