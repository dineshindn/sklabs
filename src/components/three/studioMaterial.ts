import { AdditiveBlending, Color, ShaderMaterial } from 'three';

/**
 * One light shader for every metal and glass surface in the scene. The softboxes
 * are computed from the reflection direction, so there is no environment map to
 * build and no physically based shader to compile. On integrated graphics those
 * two steps blocked the page for seconds.
 */
const vertexShader = /* glsl */ `
  varying vec3 vNormal;
  varying vec3 vView;
  varying vec3 vTint;
  uniform vec3 uTint;
  void main() {
    vec4 local = vec4(position, 1.0);
    vec3 n = normal;
    #ifdef USE_INSTANCING
      local = instanceMatrix * local;
      n = mat3(instanceMatrix) * n;
    #endif
    vTint = uTint;
    #ifdef USE_COLOR
      vTint *= color;
    #endif
    vec4 view = modelViewMatrix * local;
    vNormal = normalMatrix * n;
    vView = -view.xyz;
    gl_Position = projectionMatrix * view;
  }
`;

const studio = /* glsl */ `
  // Rectangular softbox on a plane at distance d along the first axis of r.
  float panel(vec3 r, float d, vec2 centre, vec2 halfSize, float soft) {
    float facing = r.x * sign(d);
    if (facing < 0.001) return 0.0;
    vec2 hit = abs(r.yz / facing * abs(d) - centre) - halfSize;
    return smoothstep(soft, -soft, hit.x) * smoothstep(soft, -soft, hit.y);
  }
  vec3 studioLight(vec3 r) {
    vec3 light = mix(vec3(0.004, 0.012, 0.05), vec3(0.02, 0.07, 0.24), r.y * 0.5 + 0.5);
    light += vec3(1.0) * 6.5 * panel(r.yxz, 6.0, vec2(0.0, 2.0), vec2(3.5, 1.6), 0.9);
    light += vec3(0.06, 0.65, 0.93) * 4.5 * panel(r, -6.0, vec2(1.0, 3.0), vec2(3.6, 1.1), 1.0);
    light += vec3(0.01, 0.13, 1.0) * 7.0 * panel(r, 6.0, vec2(0.0, 1.0), vec2(2.6, 2.2), 1.2);
    light += vec3(0.16, 0.37, 1.0) * 3.0 * panel(r.yxz, -5.0, vec2(2.0, 3.0), vec2(3.2, 0.9), 0.9);
    light += vec3(1.0) * 3.6 * panel(r.zxy, 7.0, vec2(-2.0, 2.0), vec2(0.7, 2.1), 0.5);
    light += vec3(0.38, 0.83, 1.0) * 4.0 * panel(r.zxy, -6.0, vec2(3.0, 3.0), vec2(2.6, 0.6), 0.7);
    return light;
  }
`;

const metalFragment = /* glsl */ `
  uniform float uGlow;
  varying vec3 vNormal;
  varying vec3 vView;
  varying vec3 vTint;
  ${studio}
  void main() {
    vec3 n = normalize(vNormal);
    vec3 v = normalize(vView);
    if (dot(n, v) < 0.0) n = -n;
    float fresnel = pow(1.0 - dot(n, v), 5.0);
    float key = max(dot(n, normalize(vec3(3.0, 5.0, 4.0))), 0.0);
    vec3 color = studioLight(reflect(-v, n)) * mix(vTint, vec3(1.0), fresnel) + vTint * (uGlow + key * 0.3 + 0.05);
    gl_FragColor = vec4(color, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

const glassFragment = /* glsl */ `
  varying vec3 vNormal;
  varying vec3 vView;
  varying vec3 vTint;
  ${studio}
  void main() {
    vec3 n = normalize(vNormal);
    vec3 v = normalize(vView);
    if (dot(n, v) < 0.0) n = -n;
    float rim = pow(1.0 - dot(n, v), 2.4);
    // Thin-film shift from cyan to violet towards the edges.
    vec3 film = mix(vTint, vec3(0.42, 0.34, 1.0), smoothstep(0.3, 0.95, rim));
    vec3 color = studioLight(reflect(-v, n)) * (0.16 + rim * 0.5) + film * rim * 0.9;
    gl_FragColor = vec4(color, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

const coreFragment = /* glsl */ `
  uniform float uGlow;
  varying vec3 vNormal;
  varying vec3 vView;
  varying vec3 vTint;
  void main() {
    float facing = abs(dot(normalize(vNormal), normalize(vView)));
    vec3 color = vTint * pow(facing, 1.6) * (0.8 + uGlow * 0.35) + vec3(0.01, 0.13, 1.0) * pow(1.0 - facing, 2.2) * 1.3;
    gl_FragColor = vec4(color, 1.0);
    #include <colorspace_fragment>
  }
`;

const uniforms = (tint: string, glow: number) => ({ uTint: { value: new Color(tint) }, uGlow: { value: glow } });

export const createMetal = (tint: string, glow = 0.08, vertexColors = false) =>
  new ShaderMaterial({ vertexShader, fragmentShader: metalFragment, uniforms: uniforms(tint, glow), vertexColors });

/** Additive, so whatever is behind the glass shows through it. */
export const createGlass = (tint: string) =>
  new ShaderMaterial({
    vertexShader,
    fragmentShader: glassFragment,
    uniforms: uniforms(tint, 0),
    transparent: true,
    blending: AdditiveBlending,
    depthWrite: false,
  });

export const createCore = (tint: string) =>
  new ShaderMaterial({ vertexShader, fragmentShader: coreFragment, uniforms: uniforms(tint, 0) });
