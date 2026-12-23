import type { PillarId } from '@/types/service';
import { hexToRgb, type PlanetSpec, type Ramp } from './stage';

const ramp = (core: string, body: string, edge: string): Ramp => [hexToRgb(core), hexToRgb(body), hexToRgb(edge)];

/** Star colours. Every ramp starts warm: that is what the centre of a galaxy looks like. */
export const ramps = {
  galaxy: ramp('#ffd9a0', '#4f8dff', '#9fc4ff'),
  ice: ramp('#ffe1b3', '#3fa9ff', '#a5ebff'),
  engineering: ramp('#ffd9a0', '#3d7dff', '#a9c8ff'),
  ai: ramp('#ffd0b0', '#7d5cff', '#d3c4ff'),
  security: ramp('#ffe1b3', '#14a4d8', '#9beaff'),
  academy: ramp('#ffe7a8', '#1fae82', '#a8f5d8'),
} satisfies Record<string, Ramp>;
export type RampId = keyof typeof ramps;

const world = (surface: number, dark: string, light: string, glow: string): Omit<PlanetSpec, 'kind' | 'sun'> => ({
  surface,
  dark: hexToRgb(dark),
  light: hexToRgb(light),
  glow: hexToRgb(glow),
});

/** One world per service. */
export const worlds: Record<PillarId, Omit<PlanetSpec, 'kind' | 'sun'>> = {
  engineering: world(0, '#0a1d4d', '#5f95ff', '#4d8bff'),
  ai: world(1, '#1b0f52', '#9b7bff', '#c3a2ff'),
  security: world(2, '#062536', '#2f8fb0', '#43d6ff'),
  academy: world(3, '#05303f', '#3fbf86', '#5ff0c0'),
};
