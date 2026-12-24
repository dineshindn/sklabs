/** GLSL for the galaxy engine. All positions arrive in CSS pixels, origin top left. */
const header = `#version 300 es
precision highp float;
`;

const noise = `
float hash(vec3 p) {
  p = fract(p * vec3(0.1031, 0.1030, 0.0973));
  p += dot(p, p.yxz + 33.33);
  return fract((p.x + p.y) * p.z);
}
float value(vec3 p) {
  vec3 i = floor(p);
  vec3 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(mix(hash(i), hash(i + vec3(1, 0, 0)), f.x), mix(hash(i + vec3(0, 1, 0)), hash(i + vec3(1, 1, 0)), f.x), f.y),
    mix(mix(hash(i + vec3(0, 0, 1)), hash(i + vec3(1, 0, 1)), f.x), mix(hash(i + vec3(0, 1, 1)), hash(i + vec3(1, 1, 1)), f.x), f.y),
    f.z);
}
float fbm(vec3 p) {
  float sum = 0.0;
  float gain = 0.5;
  for (int i = 0; i < 4; i++) {
    sum += value(p) * gain;
    p = p * 2.03 + 17.1;
    gain *= 0.5;
  }
  return sum;
}
`;

const pixelToClip = `
uniform vec2 uView;
vec4 toClip(vec2 pixel) {
  vec2 clip = pixel / uView * 2.0 - 1.0;
  return vec4(clip.x, -clip.y, 0.0, 1.0);
}
`;

const fullscreen = `${header}
const vec2 corners[3] = vec2[3](vec2(-1, -1), vec2(3, -1), vec2(-1, 3));
out vec2 vUv;
void main() {
  gl_Position = vec4(corners[gl_VertexID], 0.0, 1.0);
  vUv = corners[gl_VertexID] * 0.5 + 0.5;
}`;

/**
 * Four fields of cloud noise, baked once. The backdrop and every planet read from
 * this texture, which keeps their own shaders quick to compile and cheap to run.
 */
export const clouds = {
  vertex: fullscreen,
  fragment: `${header}${noise}
in vec2 vUv;
out vec4 outColor;
void main() {
  vec3 p = vec3(vUv * 6.0, 0.0);
  float plain = fbm(p + 4.0);
  outColor = vec4(fbm(p * 1.3 + plain * 2.2), fbm(p * 2.1 - plain * 1.6 + 9.0), fbm(p * 5.0 + 21.0), plain);
}`,
};

/** Deep blue light with a little cloud in it. It drifts slowly and ignores the scroll. */
export const backdrop = {
  vertex: fullscreen,
  fragment: `${header}
in vec2 vUv;
out vec4 outColor;
uniform sampler2D uClouds;
uniform vec2 uView;
uniform float uTime;
uniform vec3 uInk;
uniform vec3 uTintA;
uniform vec3 uTintB;
/** Centre in pixels, radius, strength of the light behind the active formation. */
uniform vec4 uAura;
uniform vec3 uAuraColor;
uniform vec3 uSunColor;
uniform float uSun;
float pool(vec2 p, vec2 centre, float size) {
  float d = length(p - centre) / size;
  return exp(-d * d);
}
void main() {
  float aspect = uView.x / uView.y;
  vec2 p = vUv * vec2(aspect, 1.0);
  float cloud = texture(uClouds, p * 0.22 + vec2(uTime * 0.0012, 0.2)).r;
  float soft = 0.7 + cloud * 0.6;
  // On a narrow screen the pools shrink, so there is still darkness around them.
  float fit = mix(0.5, 1.0, smoothstep(0.4, 1.4, aspect));
  vec3 color = uInk;
  color += uTintA * pool(p, vec2(aspect * (0.74 + 0.05 * sin(uTime * 0.07)), 0.6 + 0.08 * cos(uTime * 0.09)), 0.62 * fit) * 0.24 * fit * soft;
  color += uTintB * pool(p, vec2(aspect * (0.12 + 0.05 * cos(uTime * 0.06)), 0.22 + 0.07 * sin(uTime * 0.08)), 0.55 * fit) * 0.12 * soft;
  vec2 pixel = vec2(vUv.x, 1.0 - vUv.y) * uView;
  float reach = length(pixel - uAura.xy) / max(uAura.z, 1.0);
  color += uAuraColor * exp(-reach * reach * 1.6) * 0.16 * uAura.w * soft;
  color += uSunColor * (exp(-reach * 7.0) * 0.8 + exp(-reach * 2.6) * 0.08) * uAura.w * uSun;
  // Fine grain hides the banding a dark gradient would show.
  color += (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - 0.5) / 255.0;
  outColor = vec4(color, 1.0);
}`,
};

/** The network's particles: plain dots, or larger nodes inside a faint disc. */
export const networkDots = {
  vertex: `${header}${pixelToClip}
in vec2 aPosition;
in vec2 aShape;
in vec3 aColor;
uniform float uDpr;
out vec3 vColor;
out float vHalo;
out float vSize;
void main() {
  gl_Position = toClip(aPosition);
  vSize = max(2.0, aShape.x * uDpr);
  gl_PointSize = vSize;
  vHalo = aShape.y;
  vColor = aColor;
}`,
  fragment: `${header}
in vec3 vColor;
in float vHalo;
in float vSize;
out vec4 outColor;
void main() {
  float d = length(gl_PointCoord - 0.5) * 2.0;
  float soft = 2.0 / vSize;
  float plain = smoothstep(1.0, 0.25, d);
  float node = smoothstep(0.22 + soft, 0.22 - soft, d) + 0.2 * smoothstep(1.0, 1.0 - soft * 2.0, d);
  outColor = vec4(vColor * mix(plain, node, vHalo), 0.0);
}`,
};

/** A smooth hairline as a thin quad, since GL lines have jagged edges. */
const hairline = `
out float vAcross;
vec2 widen(vec2 from, vec2 to, float dpr) {
  float side = float(gl_VertexID / 2) * 2.0 - 1.0;
  vec2 along = to - from;
  vec2 across = vec2(-along.y, along.x) / max(length(along), 1e-3);
  float reach = 0.5 + 1.0 / dpr;
  vAcross = side * reach * dpr;
  return (gl_VertexID % 2 == 0 ? from : to) + across * side * reach;
}
`;
const hairlineFragment = `
in float vAcross;
uniform float uDpr;
float hair() {
  return clamp(0.5 * uDpr + 0.5 - abs(vAcross), 0.0, 1.0);
}
`;

export const networkLines = {
  vertex: `${header}${pixelToClip}${hairline}
in vec2 aFrom;
in vec3 aFromColor;
in vec2 aTo;
in vec3 aToColor;
uniform float uDpr;
out vec3 vColor;
void main() {
  gl_Position = toClip(widen(aFrom, aTo, uDpr));
  vColor = gl_VertexID % 2 == 0 ? aFromColor : aToColor;
}`,
  fragment: `${header}${hairlineFragment}
in vec3 vColor;
out vec4 outColor;
void main() {
  outColor = vec4(vColor * hair(), 0.0);
}`,
};

const ramp = `
uniform vec3 uRamp[3];
vec3 rampColor(float t) {
  return t < 0.5 ? mix(uRamp[0], uRamp[1], t * 2.0) : mix(uRamp[1], uRamp[2], t * 2.0 - 1.0);
}
`;

/**
 * Where a formation's particle is right now. It waits scattered around the
 * shape, then flies in along a curve; `locked` tells how far it has settled.
 */
const flight = `
/** Centre in pixels and size. */
uniform vec3 uPlace;
/** Yaw, pitch, roll. */
uniform vec3 uTurn;
/** Age in seconds, how far it has broken apart, radius that hides what is behind. */
uniform vec3 uLife;
struct Spot {
  vec2 pixel;
  float depth;
  float locked;
  float light;
};
Spot fly(vec3 home, vec4 seed) {
  float t = clamp((uLife.x - seed.w * 0.7) / 1.25, 0.0, 1.0);
  float locked = 1.0 - pow(1.0 - t, 4.0);
  float cy = cos(uTurn.x), sy = sin(uTurn.x);
  float cx = cos(uTurn.y), sx = sin(uTurn.y);
  float cz = cos(uTurn.z), sz = sin(uTurn.z);
  vec3 p = vec3(home.x * cy + home.z * sy, home.y, home.z * cy - home.x * sy);
  p = vec3(p.x, p.y * cx - p.z * sx, p.z * cx + p.y * sx);
  p = vec3(p.x * cz - p.y * sz, p.y * cz + p.x * sz, p.z);
  float swirl = (1.0 - locked) * 1.3;
  vec2 away = mat2(cos(swirl), sin(swirl), -sin(swirl), cos(swirl)) * seed.xy;
  p = mix(vec3(away, seed.z), p, locked);
  p += vec3(seed.xy, seed.z) * uLife.y * uLife.y * 0.5;
  float depth = 3.6 / (3.6 - p.z);
  Spot spot;
  spot.pixel = uPlace.xy + vec2(p.x, -p.y) * uPlace.z * depth;
  spot.depth = depth;
  spot.locked = locked;
  bool hidden = uLife.z > 0.0 && p.z < 0.0 && length(p.xy) * depth < uLife.z;
  spot.light = hidden ? 0.0 : (0.55 + p.z * 0.4) * smoothstep(0.0, 0.25, uLife.x) * (1.0 - uLife.y);
  return spot;
}
`;

/** A formation's nodes and dust. */
export const shapeDots = {
  vertex: `${header}${pixelToClip}${ramp}${flight}
in vec3 aHome;
in vec4 aSeed;
/** Size, brightness, tone. */
in vec3 aLook;
uniform float uDpr;
uniform float uTime;
out vec3 vColor;
void main() {
  Spot spot = fly(aHome, aSeed);
  gl_Position = toClip(spot.pixel);
  float node = step(4.0, aLook.x);
  // Small shapes need smaller nodes, but slightly larger dust.
  float scale = mix(min(1.3, 0.75 + 90.0 / uPlace.z), clamp(uPlace.z / 260.0, 0.6, 1.1), node);
  gl_PointSize = max(1.5, aLook.x * spot.depth * uDpr * scale);
  float twinkle = 0.84 + 0.16 * sin(uTime * (1.0 + aSeed.w * 2.0) + aSeed.x * 40.0);
  float waiting = mix(0.35 + 0.35 * node, 1.0, spot.locked);
  vColor = (rampColor(aLook.z) + node * 0.25) * aLook.y * spot.light * twinkle * waiting * 1.25;
}`,
  fragment: `${header}
in vec3 vColor;
out vec4 outColor;
void main() {
  float d = length(gl_PointCoord - 0.5) * 2.0;
  outColor = vec4(vColor * smoothstep(1.0, 0.15, d), 0.0);
}`,
};

/** The links between a formation's nodes and, drawn as points, the signals that run along them. */
export const shapeLinks = {
  vertex: `${header}${pixelToClip}${ramp}${flight}${hairline}
in vec3 aFrom;
in vec4 aFromSeed;
in vec3 aTo;
in vec4 aToSeed;
in float aTone;
in float aPhase;
uniform float uDpr;
uniform float uTime;
uniform float uSignal;
out vec3 vColor;
void main() {
  Spot a = fly(aFrom, aFromSeed);
  Spot b = fly(aTo, aToSeed);
  float formed = min(a.locked, b.locked);
  if (uSignal > 0.5) {
    float along = fract(uTime * 0.55 + aPhase);
    gl_Position = toClip(mix(a.pixel, b.pixel, along));
    gl_PointSize = 6.0 * a.depth * uDpr;
    vAcross = 0.0;
    vColor = vec3(0.8, 0.92, 1.0) * sin(along * 3.14159) * formed * min(a.light, b.light) * 1.6;
    return;
  }
  gl_Position = toClip(widen(a.pixel, b.pixel, uDpr));
  gl_PointSize = 1.0;
  float light = gl_VertexID % 2 == 0 ? a.light : b.light;
  // Links stay faint while particles are on their way and flash as they lock.
  float flash = smoothstep(0.75, 0.96, formed) * (1.0 - smoothstep(0.96, 1.0, formed));
  vColor = rampColor(aTone) * light * (0.06 + 0.62 * smoothstep(0.5, 1.0, formed) + flash * 0.9);
}`,
  fragment: `${header}${hairlineFragment}
in vec3 vColor;
uniform float uSignal;
out vec4 outColor;
void main() {
  float light = uSignal > 0.5 ? smoothstep(1.0, 0.1, length(gl_PointCoord - 0.5) * 2.0) : hair();
  outColor = vec4(vColor * light, 0.0);
}`,
};

/** A lit sphere with atmosphere. uSurface picks the world. */
export const planet = {
  vertex: `${header}${pixelToClip}
const vec2 corners[4] = vec2[4](vec2(-1, -1), vec2(1, -1), vec2(-1, 1), vec2(1, 1));
uniform vec2 uCentre;
uniform float uRadius;
out vec2 vPoint;
void main() {
  vec2 corner = corners[gl_VertexID] * 1.4;
  vPoint = vec2(corner.x, -corner.y);
  gl_Position = toClip(uCentre + corner * uRadius);
}`,
  fragment: `${header}
in vec2 vPoint;
out vec4 outColor;
uniform sampler2D uClouds;
uniform int uSurface;
uniform float uRadius;
uniform float uTurn;
uniform vec3 uDark;
uniform vec3 uLight;
uniform vec3 uGlow;
uniform vec3 uSun;

// The noise wrapped onto the sphere from three sides, so there are no seams or poles.
vec4 field(vec3 p, vec3 n) {
  vec3 w = pow(abs(n), vec3(5.0));
  w /= w.x + w.y + w.z;
  return texture(uClouds, p.yz + 0.31) * w.x + texture(uClouds, p.zx + 0.57) * w.y + texture(uClouds, p.xy + 0.13) * w.z;
}
float line(float v, float level, float width) {
  return smoothstep(width, 0.0, abs(v - level));
}

void main() {
  float r = length(vPoint);
  float feather = 1.5 / uRadius;
  vec3 color = vec3(0.0);
  float alpha = smoothstep(1.0, 1.0 - feather, r);
  float inner = min(r, 0.9999);
  vec3 n = vec3(vPoint * (inner / max(r, 1e-4)), sqrt(1.0 - inner * inner));
  float c = cos(uTurn);
  float s = sin(uTurn);
  // The axis leans slightly, as most planets' do.
  vec3 q = vec3(n.x * 0.96 + n.y * 0.28, n.y * 0.96 - n.x * 0.28, n.z);
  q = vec3(q.x * c + q.z * s, q.y, q.z * c - q.x * s);
  // Large planets repeat the texture more finely, so a horizon stays crisp.
  float zoom = 0.2 * max(1.0, uRadius / 420.0);
  vec4 base = field(q * zoom, q);
  vec4 fine = field(q * zoom * 3.7, q);
  float sun = dot(n, uSun);
  float day = smoothstep(-0.18, 0.75, sun);
  float dusk = 1.0 - smoothstep(-0.1, 0.35, sun);
  vec3 ground;
  vec3 night = vec3(0.0);
  if (uSurface == 0) {
    // Engineering: a built world. Plates by day, lit streets by night.
    float land = smoothstep(0.4, 0.62, base.r);
    vec2 grid = vec2(atan(q.x, q.z) * 14.0, q.y * 20.0);
    vec2 at = abs(fract(grid) - 0.5);
    vec2 soft = fwidth(grid) * 1.5;
    float street = max(smoothstep(0.5 - soft.x - 0.03, 0.5, at.x), smoothstep(0.5 - soft.y - 0.03, 0.5, at.y));
    street *= 1.0 - smoothstep(0.25, 0.6, max(soft.x, soft.y));
    ground = mix(uDark, uLight, land * 0.55 + fine.b * 0.3) + uLight * street * 0.14;
    float lamps = smoothstep(0.52, 0.7, fine.g);
    night = mix(uLight, vec3(1.0, 0.82, 0.55), 0.6) * land * (street * 0.5 + lamps * 0.9);
  } else if (uSurface == 1) {
    // AI: a gas giant whose bands fold into each other.
    float bands = texture(uClouds, vec2(0.2 + base.a * 0.16, q.y * 0.42 + base.r * 0.16 + fine.a * 0.02)).r;
    ground = mix(uDark, uLight, smoothstep(0.34, 0.66, bands));
    ground = mix(ground, uGlow, smoothstep(0.52, 0.7, base.g) * 0.6);
    ground *= 0.8 + fine.a * 0.4;
  } else if (uSurface == 2) {
    // Security: a shielded world, with energy running along its contour lines.
    ground = mix(uDark, uLight, smoothstep(0.3, 0.75, base.g) * 0.6 + fine.b * 0.25);
    float contour = line(base.a, 0.42, 0.012) + line(base.a, 0.5, 0.014) + line(base.a, 0.58, 0.012);
    ground += uGlow * contour * 0.55;
    night = uGlow * contour * 0.5;
  } else {
    // Academy: a living world of land, sea and cloud.
    float land = smoothstep(0.5, 0.54, base.r + fine.a * 0.08 - 0.02);
    vec3 sea = uDark * (1.0 + 1.6 * pow(max(sun, 0.0), 8.0));
    ground = mix(sea, uLight * (0.45 + fine.b * 0.9), land);
    float cloud = smoothstep(0.5, 0.72, field(q * zoom * 1.6 + uTurn * 0.06, q).g);
    ground = mix(ground, vec3(0.86, 0.95, 1.0), cloud * 0.75);
  }
  float limb = pow(1.0 - n.z, 3.2);
  color = ground * day * 1.15 + night * dusk;
  color += uGlow * limb * (0.1 + smoothstep(-0.35, 0.6, sun) * 0.95);
  color *= alpha;

  // Atmosphere spilling past the edge, on the lit side.
  float outside = max(r - 1.0, 0.0);
  float halo = exp(-outside * 13.0) * 0.5 + exp(-outside * 40.0) * 0.35;
  halo *= smoothstep(0.4, 0.26, outside) * (1.0 - alpha) * smoothstep(-0.5, 0.7, sun);
  outColor = vec4(color + uGlow * halo, alpha);
}`,
};
