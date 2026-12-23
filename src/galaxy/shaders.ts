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
 * Four fields of cloud noise, baked once. The nebula and every planet read from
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

export const backdrop = {
  vertex: fullscreen,
  fragment: `${header}
in vec2 vUv;
out vec4 outColor;
uniform sampler2D uClouds;
uniform vec2 uView;
uniform float uScroll;
uniform vec3 uInk;
uniform vec3 uTintA;
uniform vec3 uTintB;
/** Centre in pixels, radius, strength of the light behind the active formation. */
uniform vec4 uAura;
uniform vec3 uAuraColor;
uniform vec3 uSunColor;
uniform float uSun;
void main() {
  vec2 p = vUv * vec2(uView.x / uView.y, 1.0);
  vec2 bend = (texture(uClouds, p * 0.5 + 0.2).ga - 0.5) * 0.16;
  vec3 near = texture(uClouds, p * 0.3 + bend + vec2(0.0, -uScroll * 0.00016)).rgb;
  vec3 far = texture(uClouds, p.yx * 0.22 - bend + vec2(0.4, -uScroll * 0.00007)).rgb;
  float gas = smoothstep(0.34, 0.78, near.r);
  float veil = smoothstep(0.34, 0.76, far.g);
  float lane = 1.0 - smoothstep(0.42, 0.7, near.b) * 0.45;
  vec3 color = uInk;
  color += uTintA * gas * 0.2 * lane;
  color += uTintB * veil * 0.15 * lane;
  vec2 pixel = vec2(vUv.x, 1.0 - vUv.y) * uView;
  float reach = length(pixel - uAura.xy) / max(uAura.z, 1.0);
  color += uAuraColor * exp(-reach * reach * 2.2) * 0.2 * uAura.w * (0.55 + near.r);
  color += uSunColor * (exp(-reach * 7.0) * 0.8 + exp(-reach * 2.6) * 0.08) * uAura.w * uSun;
  // Fine grain hides the banding a dark gradient would show.
  color += (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - 0.5) / 255.0;
  outColor = vec4(color, 1.0);
}`,
};

/** Fixed stars. Each is a pair of vertices, so a fast scroll can stretch it into a streak. */
export const stars = {
  vertex: `${header}${pixelToClip}
in vec3 aStar;
in float aEnd;
uniform float uScroll;
uniform float uSpeed;
uniform float uTime;
uniform float uDpr;
out float vAlpha;
void main() {
  float depth = aStar.z;
  float span = uView.y + 80.0;
  float y = mod(aStar.y * span - uScroll * depth * 0.32, span) - 40.0;
  y += aEnd * uSpeed * depth;
  gl_Position = toClip(vec2(aStar.x * uView.x, y));
  gl_PointSize = (0.7 + depth * depth * 1.7) * uDpr;
  float twinkle = 0.75 + 0.25 * sin(uTime * (0.5 + depth) + aStar.x * 90.0);
  vAlpha = (0.12 + depth * 0.5) * twinkle * (1.0 - aEnd * 0.9);
}`,
  fragment: `${header}
in float vAlpha;
out vec4 outColor;
void main() {
  outColor = vec4(vec3(0.8, 0.88, 1.0) * vAlpha, 0.0);
}`,
};

const ramp = `
uniform vec3 uRamp[3];
vec3 rampColor(float t) {
  return t < 0.5 ? mix(uRamp[0], uRamp[1], t * 2.0) : mix(uRamp[1], uRamp[2], t * 2.0 - 1.0);
}
`;

/** Formation stars and, with the same buffer, the links between them. */
export const particles = {
  vertex: `${header}${pixelToClip}${ramp}
in vec2 aPosition;
in vec3 aLook;
uniform float uDpr;
uniform float uLink;
out vec3 vColor;
void main() {
  gl_Position = toClip(aPosition);
  gl_PointSize = max(1.0, aLook.x * uDpr);
  vColor = rampColor(aLook.z) * aLook.y * uLink;
}`,
  fragment: `${header}
in vec3 vColor;
uniform float uSoft;
out vec4 outColor;
void main() {
  float falloff = 1.0;
  if (uSoft > 0.5) {
    float d = length(gl_PointCoord - 0.5) * 2.0;
    falloff = smoothstep(1.0, 0.1, d);
  }
  outColor = vec4(vColor * falloff, 0.0);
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
