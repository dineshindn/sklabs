import type { ShapeId } from './formations';

export type Rgb = [number, number, number];
/** Three stops: 0 is the hot core, 1 the outer edge. */
export type Ramp = [Rgb, Rgb, Rgb];

export interface FormationSpec {
  kind: 'formation';
  shape: ShapeId;
  ramp: Ramp;
  /** Radians; positive tips the top towards the viewer. */
  tilt: number;
  roll: number;
  /** Flat-fronted shapes sway so they stay readable; round ones turn. */
  turn: 'spin' | 'sway';
  scale: number;
  /** Radius of a planet at the centre that hides stars behind it, in shape units. */
  occlude: number;
  /** Puts a bright sun at the centre. */
  sun: boolean;
}

export interface PlanetSpec {
  kind: 'planet';
  surface: number;
  dark: Rgb;
  light: Rgb;
  glow: Rgb;
  /** Direction to the sun: x right, y up, z towards the viewer. */
  sun: Rgb;
}

export type AnchorSpec = FormationSpec | PlanetSpec;
export interface Anchor {
  element: HTMLElement;
  spec: AnchorSpec;
}

/**
 * Meeting point between React and the engine. Components register the element
 * their object should appear over; the engine reads the set every frame.
 */
const anchors = new Set<Anchor>();
const listeners = new Set<() => void>();

export const stage = {
  anchors,
  add(anchor: Anchor) {
    anchors.add(anchor);
    listeners.forEach((listener) => listener());
    return () => {
      anchors.delete(anchor);
      listeners.forEach((listener) => listener());
    };
  },
  subscribe(listener: () => void) {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  },
};

export function hexToRgb(hex: string): Rgb {
  const value = Number.parseInt(hex.slice(1), 16);
  return [(value >> 16) / 255, ((value >> 8) & 255) / 255, (value & 255) / 255];
}
