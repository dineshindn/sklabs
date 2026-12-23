import { useFrame } from '@react-three/fiber';
import { useMemo, useRef } from 'react';
import { DoubleSide, type Group, type Mesh } from 'three';
import { colors } from '@/theme/tokens';
import { createStarGeometry, createSwooshGeometry } from './geometry';
import { createCore, createGlass, createMetal } from './studioMaterial';
import type { SceneProgress } from './types';

/** Resting tilt of each swoosh and how fast it turns in its own plane. */
const SWOOSHES = [
  { shape: { radius: 1.72, arc: 5.1, width: 0.17 }, from: colors.ice, to: colors.brand, tilt: [1.12, 0.35, 0.2], speed: 0.2 },
  { shape: { radius: 1.98, arc: 4.2, width: 0.13 }, from: colors.brand, to: colors.iceSoft, tilt: [1.9, -0.5, 1.1], speed: -0.15 },
  { shape: { radius: 1.46, arc: 3.6, width: 0.09 }, from: colors.white, to: colors.brandSoft, tilt: [0.45, 1.15, 2.4], speed: 0.27 },
];

/** Glass star with a lit star inside, held within three metal swooshes. */
export function IntelligenceCore({ progress }: { progress: SceneProgress }) {
  const shell = useRef<Mesh>(null);
  const heart = useRef<Mesh>(null);
  const rings = useRef<(Group | null)[]>([]);

  const parts = useMemo(
    () => ({
      shell: createStarGeometry(1.5, 26),
      heart: createStarGeometry(0.92, 16, 0.7),
      swooshes: SWOOSHES.map(({ shape, from, to }) => createSwooshGeometry(shape, from, to)),
      glass: createGlass(colors.brandSoft),
      core: createCore(colors.ice),
      metal: createMetal(colors.white, 0.04, true),
    }),
    [],
  );
  // The far side of the glass shows through, which gives the crystal its depth.
  parts.glass.side = DoubleSide;

  useFrame(({ clock }, delta) => {
    const time = clock.elapsedTime;
    const step = Math.min(delta, 0.05);
    const open = progress.current;
    if (shell.current) {
      shell.current.rotation.y = Math.sin(time * 0.22) * 0.55 + open * 1.4;
      shell.current.rotation.z = Math.sin(time * 0.17) * 0.12 + open * 0.5;
    }
    if (heart.current) {
      heart.current.rotation.y = -time * 0.35;
      heart.current.scale.setScalar(1 + Math.sin(time * 1.4) * 0.035);
    }
    parts.core.uniforms.uGlow.value = Math.sin(time * 1.4) * 0.5 + 0.5;
    rings.current.forEach((ring, index) => {
      if (!ring) return;
      const { tilt, speed } = SWOOSHES[index];
      ring.rotation.x = tilt[0] + open * (1.45 - tilt[0]);
      ring.rotation.y = tilt[1] * (1 - open);
      ring.children[0].rotation.z += step * speed;
      ring.scale.setScalar(1 + open * (0.18 + index * 0.16));
    });
  });

  return (
    <group>
      <mesh ref={heart} geometry={parts.heart} material={parts.core} />
      <mesh ref={shell} geometry={parts.shell} material={parts.glass} renderOrder={2} />
      {SWOOSHES.map(({ tilt }, index) => (
        <group
          key={index}
          ref={(node) => {
            rings.current[index] = node;
          }}
          rotation={[tilt[0], tilt[1], 0]}
        >
          <mesh geometry={parts.swooshes[index]} material={parts.metal} rotation={[0, 0, tilt[2]]} />
        </group>
      ))}
    </group>
  );
}
