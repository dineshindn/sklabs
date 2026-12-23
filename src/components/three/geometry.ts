import {
  BufferAttribute,
  BufferGeometry,
  Color,
  OctahedronGeometry,
  Vector3,
} from 'three';
import { mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

/**
 * The SK logo star in three dimensions: a superquadric with concave faces
 * (|x|^p + |y|^p + |z|^p = 1, p < 1), drawn out to soft points on each axis.
 * An octahedron is the base because its edges already lie on the star's creases.
 */
export function createStarGeometry(radius: number, detail: number, power = 0.62) {
  const geometry = mergeVertices(new OctahedronGeometry(1, detail).deleteAttribute('normal').deleteAttribute('uv'));
  const position = geometry.getAttribute('position');
  const v = new Vector3();
  for (let i = 0; i < position.count; i++) {
    v.fromBufferAttribute(position, i).normalize();
    // Pull samples towards the axes, where the surface needs the detail.
    v.set(Math.sign(v.x) * Math.abs(v.x) ** 1.35, Math.sign(v.y) * Math.abs(v.y) ** 1.35, Math.sign(v.z) * Math.abs(v.z) ** 1.35);
    const norm = (Math.abs(v.x) ** power + Math.abs(v.y) ** power + Math.abs(v.z) ** power) ** (-1 / power);
    v.multiplyScalar(norm * radius);
    position.setXYZ(i, v.x, v.y, v.z);
  }
  geometry.computeVertexNormals();
  return geometry;
}

/** A ribbon that swells and tapers along an ellipse, like the swoosh in the SK logo. */
export function createSwooshGeometry(
  { radius, squash = 1, arc, width, thickness = 0.24 }: { radius: number; squash?: number; arc: number; width: number; thickness?: number },
  from: string,
  to: string,
) {
  const along = 120;
  const around = 12;
  const positions: number[] = [];
  const shades: number[] = [];
  const indices: number[] = [];
  const start = new Color(from);
  const end = new Color(to);
  const color = new Color();

  for (let i = 0; i <= along; i++) {
    const t = i / along;
    const angle = t * arc;
    const half = width * Math.sin(Math.PI * t) ** 0.75 + 0.002;
    color.lerpColors(start, end, t);
    for (let j = 0; j < around; j++) {
      const phase = (j / around) * Math.PI * 2;
      const r = radius + Math.cos(phase) * half * thickness;
      positions.push(Math.cos(angle) * r, Math.sin(angle) * r * squash, Math.sin(phase) * half);
      shades.push(color.r, color.g, color.b);
      if (i < along) {
        const a = i * around + j;
        const b = i * around + ((j + 1) % around);
        indices.push(a, a + around, b, b, a + around, b + around);
      }
    }
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new BufferAttribute(new Float32Array(positions), 3));
  geometry.setAttribute('color', new BufferAttribute(new Float32Array(shades), 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}
