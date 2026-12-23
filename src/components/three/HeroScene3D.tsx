import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { type RefObject, useCallback, useEffect, useRef, useState } from 'react';
import { type Group, MathUtils } from 'three';
import { IntelligenceCore } from './IntelligenceCore';
import type { SceneProgress } from './types';

interface HeroScene3DProps {
  progress: SceneProgress;
  /** Element whose pointer movement drives the parallax. */
  eventSource: RefObject<HTMLElement | null>;
  /** Stops rendering entirely while the hero is off screen. */
  active: boolean;
  onReady: () => void;
}

const SLOW_FRAME = 1 / 38;
const SAMPLE_FRAMES = 90;

/** Leans the star towards the pointer and tips it open on scroll. */
function Rig({ progress, onReady }: Pick<HeroScene3DProps, 'progress' | 'onReady'>) {
  const rig = useRef<Group>(null);
  const setDpr = useThree((state) => state.setDpr);
  const sample = useRef({ frames: 0, time: 0 });

  useFrame(({ pointer }, delta) => {
    if (!rig.current) return;
    const open = progress.current;
    const { rotation, scale } = rig.current;
    rotation.y = MathUtils.damp(rotation.y, pointer.x * 0.28, 3, delta);
    rotation.x = MathUtils.damp(rotation.x, 0.16 - pointer.y * 0.16 + open * 0.55, 3, delta);
    scale.setScalar(1 - open * 0.12);

    // After a warm-up, drop to 1x resolution once if this device cannot keep up.
    const current = sample.current;
    current.frames += 1;
    if (current.frames === 2) onReady();
    if (current.frames > 20 && current.frames <= SAMPLE_FRAMES) current.time += delta;
    if (current.frames === SAMPLE_FRAMES && current.time / (SAMPLE_FRAMES - 20) > SLOW_FRAME) setDpr(1);
  });

  return (
    <group ref={rig} rotation={[0.16, 0, 0]}>
      <IntelligenceCore progress={progress} />
    </group>
  );
}

/** Compiles every shader off the main thread before the first frame is drawn. */
function Precompile({ onDone }: { onDone: () => void }) {
  const gl = useThree((state) => state.gl);
  const scene = useThree((state) => state.scene);
  const camera = useThree((state) => state.camera);
  useEffect(() => {
    let cancelled = false;
    const finish = () => {
      if (!cancelled) onDone();
    };
    gl.compileAsync(scene, camera).then(finish, finish);
    return () => {
      cancelled = true;
    };
  }, [gl, scene, camera, onDone]);
  return null;
}

/** The live glass star, drawn over the galaxy on a transparent canvas. */
export default function HeroScene3D({ progress, eventSource, active, onReady }: HeroScene3DProps) {
  const [compiled, setCompiled] = useState(false);
  const onCompiled = useCallback(() => setCompiled(true), []);
  return (
    <Canvas
      frameloop={active && compiled ? 'always' : 'never'}
      dpr={[1, 1.5]}
      camera={{ position: [0, 0, 8.4], fov: 32 }}
      gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      eventSource={eventSource as RefObject<HTMLElement>}
      eventPrefix="client"
      aria-hidden
    >
      <Precompile onDone={onCompiled} />
      <Rig progress={progress} onReady={onReady} />
    </Canvas>
  );
}
