import { type Placement, createConstellations } from './constellation';
import type { ShapeId } from './formations';
import { describe, link } from './gl';
import { type Hub, createNetwork } from './network';
import * as source from './shaders';
import { type Anchor, type FormationSpec, type PlanetSpec, type Ramp, type Rgb, stage } from './stage';

const CLOUD_SIZE = 1024;
const INK: Rgb = [0.016, 0.027, 0.075];
const IDLE_RAMP: Ramp = [
  [1, 0.86, 0.66],
  [0.25, 0.5, 1],
  [0.45, 0.68, 1],
];
/** Least time between two pulses through the network, in seconds. */
const PULSE_GAP = 1.1;
/** Seconds a replaced shape takes to break apart. */
const LEAVE_TIME = 0.6;
const NOWHERE = -1e4;

interface Options {
  /** One still frame per change, with nothing moving by itself. */
  still: boolean;
  onReady: () => void;
}
interface ShapeState {
  spec: FormationSpec;
  age: number;
  started: boolean;
  previous: { spec: FormationSpec; age: number; leaving: number } | null;
}

const damp = (rate: number, delta: number) => 1 - Math.exp(-rate * delta);

/**
 * Draws the whole site's backdrop on one fixed canvas: soft light, a network of
 * linked particles, planets, and formations that link themselves together when
 * their section comes into view. The backdrop and network ignore the scroll;
 * planets and formations stay with their element.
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
  const handles = {
    clouds: link(gl, source.clouds),
    backdrop: link(gl, source.backdrop),
    networkDots: link(gl, source.networkDots),
    networkLines: link(gl, source.networkLines),
    shapeDots: link(gl, source.shapeDots),
    shapeLinks: link(gl, source.shapeLinks),
    planet: link(gl, source.planet),
  };

  let disposed = false;
  let frame = 0;
  let stopRendering = () => {};

  // Everything below runs once the driver has finished compiling, off the main thread where it can.
  const begin = () => {
    const clouds = describe(gl, handles.clouds);
    const backdrop = describe(gl, handles.backdrop);
    const planet = describe(gl, handles.planet);
    const network = createNetwork(gl, describe(gl, handles.networkDots), describe(gl, handles.networkLines), IDLE_RAMP[1]);
    const constellations = createConstellations(gl, describe(gl, handles.shapeDots), describe(gl, handles.shapeLinks), window.innerWidth < 768);

    // Cloud texture
    const texture = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, CLOUD_SIZE, CLOUD_SIZE, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.MIRRORED_REPEAT);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.MIRRORED_REPEAT);
    gl.bindFramebuffer(gl.FRAMEBUFFER, gl.createFramebuffer());
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, texture, 0);
    gl.viewport(0, 0, CLOUD_SIZE, CLOUD_SIZE);
    const empty = gl.createVertexArray();
    gl.bindVertexArray(empty);
    gl.useProgram(clouds.handle);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.generateMipmap(gl.TEXTURE_2D);

    let width = 0;
    let height = 0;
    let dpr = 1;
    let quality = Math.min(window.devicePixelRatio || 1, 1.5);
    let time = 0;
    let last = performance.now();
    let slow = 0;
    let sampled = 0;
    let leader: Element | null = null;
    let pulsed = -PULSE_GAP;
    const states = new WeakMap<Element, ShapeState>();
    const pointer = { x: NOWHERE, y: NOWHERE, leanX: 0, leanY: 0 };
    const ramp = IDLE_RAMP.map((stop) => [...stop]) as Ramp;
    const tint: [Rgb, Rgb] = [[0.1, 0.3, 1], [0.35, 0.2, 0.9]];
    const aura = { x: 0, y: 0, radius: 1, strength: 0, sun: 0 };

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = quality;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      if (still) queue();
    };

    /** Everything on screen this frame, and the object that leads it. */
    const survey = (delta: number) => {
      const placements: Placement[] = [];
      const planets: { spec: PlanetSpec; x: number; y: number; radius: number }[] = [];
      let lead: { anchor: Anchor; x: number; y: number; size: number; score: number } | null = null;
      for (const anchor of stage.anchors) {
        const { element, spec } = anchor;
        const rect = element.getBoundingClientRect();
        const radius = Math.min(rect.width, rect.height) / 2;
        const x = rect.left + rect.width / 2;
        const y = rect.top + rect.height / 2;
        const margin = radius * 1.4;
        if (radius < 2 || y + margin < 0 || y - margin > height || x + margin < 0 || x - margin > width) {
          // Out of sight: assemble again next time.
          states.delete(element);
          continue;
        }
        // Whatever is nearest the middle leads; formations win over planets.
        const formation = spec.kind === 'formation';
        const score = (formation ? 1.6 : 1.2) - Math.abs(y - height / 2) / height + (element === leader ? 0.16 : 0);
        if (score > (lead?.score ?? 0.75)) lead = { anchor, x, y, size: radius * (formation ? spec.scale : 1), score };
        if (!formation) {
          planets.push({ spec, x, y, radius });
          continue;
        }

        let state = states.get(element);
        if (!state) states.set(element, (state = { spec, age: 0, started: false, previous: null }));
        if (state.spec.shape !== spec.shape) state = Object.assign(state, { previous: { spec: state.spec, age: state.age, leaving: 0 }, age: 0 });
        state.spec = spec;
        state.started ||= y < height * 0.92 && y > height * 0.02;
        if (still) state.age = 100;
        else if (state.started) state.age += delta;
        if (still) state.previous = null;

        const swing = spec.turn === 'spin' ? time * 0.2 : Math.sin(time * 0.45) * 0.55;
        const place = (from: FormationSpec, shape: ShapeId, age: number, leaving: number) =>
          placements.push({ spec: from, shape, x, y, size: radius * from.scale, age, leaving, yaw: swing + pointer.leanX * 0.35, pitch: from.tilt + pointer.leanY * 0.16 });
        if (state.previous) {
          state.previous.leaving += delta / LEAVE_TIME;
          if (state.previous.leaving >= 1) state.previous = null;
          else place(state.previous.spec, state.previous.spec.shape, state.previous.age, state.previous.leaving);
        }
        place(spec, spec.shape, state.age, 0);
      }
      return { placements, planets, lead };
    };

    const render = (delta: number) => {
      const { placements, planets, lead } = survey(delta);
      const spec = lead?.anchor.spec;
      const formation = spec?.kind === 'formation' ? spec : undefined;
      const color = formation ? formation.ramp[1] : spec?.kind === 'planet' ? spec.glow : IDLE_RAMP[1];

      // A new section has arrived: let the network know.
      if (lead && lead.anchor.element !== leader && (still || time - pulsed > PULSE_GAP)) {
        leader = lead.anchor.element;
        pulsed = time;
        network.pulse(lead.x, lead.y, color);
      }

      const goal = formation?.ramp ?? IDLE_RAMP;
      const blend = still ? 1 : damp(2.4, delta);
      for (let s = 0; s < 3; s++) for (let c = 0; c < 3; c++) ramp[s][c] += (goal[s][c] - ramp[s][c]) * blend;
      for (let c = 0; c < 3; c++) {
        tint[0][c] += (goal[1][c] - tint[0][c]) * blend * 0.6;
        tint[1][c] += (goal[2][c] * 0.7 + (c === 2 ? 0.3 : 0.05) - tint[1][c]) * blend * 0.6;
      }
      aura.strength += ((formation ? 1 : 0) - aura.strength) * blend;
      aura.sun += ((formation?.sun ? 1 : 0) - aura.sun) * blend;
      if (lead && formation) Object.assign(aura, { x: lead.x, y: lead.y, radius: lead.size });

      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.disable(gl.BLEND);
      gl.bindVertexArray(empty);
      gl.useProgram(backdrop.handle);
      gl.uniform2f(backdrop.at.uView, width, height);
      gl.uniform1f(backdrop.at.uTime, time);
      gl.uniform3fv(backdrop.at.uInk, INK);
      gl.uniform3fv(backdrop.at.uTintA, tint[0]);
      gl.uniform3fv(backdrop.at.uTintB, tint[1]);
      gl.uniform4f(backdrop.at.uAura, aura.x, aura.y, aura.radius, aura.strength);
      gl.uniform3fv(backdrop.at.uAuraColor, ramp[1]);
      gl.uniform3fv(backdrop.at.uSunColor, ramp[0]);
      gl.uniform1f(backdrop.at.uSun, aura.sun);
      gl.drawArrays(gl.TRIANGLES, 0, 3);

      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      const hubs: Hub[] = planets.map(({ x, y, radius, spec: { glow } }) => ({ x, y, radius, color: glow }));
      network.draw({ width, height, dpr, time, delta, still, pointer, hubs });

      if (planets.length) {
        gl.bindVertexArray(empty);
        gl.useProgram(planet.handle);
        const { at } = planet;
        gl.uniform2f(at.uView, width, height);
        for (const { spec: world, x, y, radius } of planets) {
          const [sx, sy, sz] = world.sun;
          const n = Math.hypot(sx, sy, sz);
          gl.uniform2f(at.uCentre, x, y);
          gl.uniform1f(at.uRadius, radius);
          gl.uniform1f(at.uTurn, time * 0.05 + world.surface * 1.7);
          gl.uniform1i(at.uSurface, world.surface);
          gl.uniform3fv(at.uDark, world.dark);
          gl.uniform3fv(at.uLight, world.light);
          gl.uniform3fv(at.uGlow, world.glow);
          gl.uniform3f(at.uSun, sx / n, sy / n, sz / n);
          gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
        }
      }
      constellations.draw(placements, { width, height, dpr, time, still });
    };

    const tick = (now: number) => {
      frame = 0;
      const elapsed = (now - last) / 1000;
      const delta = Math.min(elapsed, 0.05);
      last = now;
      if (!still) time += delta;
      const inside = pointer.x > NOWHERE;
      const ease = damp(3, delta);
      pointer.leanX += ((inside ? (pointer.x / width) * 2 - 1 : 0) - pointer.leanX) * ease;
      pointer.leanY += ((inside ? (pointer.y / height) * 2 - 1 : 0) - pointer.leanY) * ease;
      render(delta);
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
      pointer.x = event.clientX;
      pointer.y = event.clientY;
    };
    const onLeave = () => {
      pointer.x = pointer.y = NOWHERE;
    };
    const onVisible = () => {
      last = performance.now();
      queue();
    };
    window.addEventListener('resize', resize);
    document.addEventListener('visibilitychange', onVisible);
    if (still) window.addEventListener('scroll', queue, { passive: true });
    else {
      window.addEventListener('pointermove', onPointer, { passive: true });
      document.documentElement.addEventListener('pointerleave', onLeave);
    }
    const unsubscribe = stage.subscribe(queue);
    resize();
    queue();
    onReady();

    stopRendering = () => {
      window.removeEventListener('resize', resize);
      window.removeEventListener('scroll', queue);
      window.removeEventListener('pointermove', onPointer);
      document.documentElement.removeEventListener('pointerleave', onLeave);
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
