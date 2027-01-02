export const MAX_BALLS = 12

/** Side of the squares the canvas is drawn in, in canvas pixels. */
export const TILE = 48

/** What a tile has in it. Most are only glow or only the middle of one ball, which are quick to draw. */
export const GLOW = 0
export const SOLID = 1
export const EDGES = 2

/**
 * One square per instance. Each carries two lists of balls, four bits a ball: those whose glow reaches
 * it, and the few that can be part of its surface.
 */
export const VERTEX = `#version 300 es
uniform vec2 uRes;
layout(location = 0) in uvec3 aTile;   // column and row; what it holds; the solid ball
layout(location = 1) in uvec3 aGlow;   // how many, balls 0 to 7, balls 8 to 11
layout(location = 2) in uvec3 aNear;
flat out uvec2 vTile;
flat out uvec3 vGlow;
flat out uvec3 vNear;
void main() {
  vec2 corner = vec2(gl_VertexID & 1, gl_VertexID >> 1);
  vec2 tile = vec2(aTile.x & 0xffffu, aTile.x >> 16);
  gl_Position = vec4(min((tile + corner) * ${TILE}., uRes) / uRes * 2. - 1., 0., 1.);
  vTile = aTile.yz;
  vGlow = aGlow;
  vNear = aNear;
}`

/**
 * Metaballs with a glossy, liquid surface.
 *
 * World space: y runs -1 (bottom) to 1 (top), x runs -aspect to aspect, and the camera looks
 * straight down -z. The colours are the style guide's, passed in from the CSS custom properties.
 * Everything that isn't a ball or its glow stays transparent: the backdrop behind is plain CSS.
 *
 * This runs for every pixel of every frame, so it does as little as it can. Where one ball is on its
 * own its surface comes from a formula. Where balls blend, a few steps of Newton's method find it.
 * Only the planet's rim, and where a ball touches it, are raymarched.
 */
export const FRAGMENT = `#version 300 es
precision highp float;
#define MAX ${MAX_BALLS}
uniform vec2 uRes;
uniform float uPx;      // world units per device pixel
uniform vec4 uB[MAX];   // xyz, radius
uniform int uN;
uniform int uHorizon;   // the ball drawn as a horizon, or -1
uniform float uRim;     // how far into the horizon its soft edge goes
uniform float uShown;   // how much of the horizon shows once it has risen
uniform float uK;
uniform vec3 uLight;
uniform vec3 uLime;
uniform vec3 uDeep;
uniform vec3 uMoss;
uniform vec3 uTeal;
uniform vec3 uMist;
uniform vec3 uPitch;
flat in uvec2 vTile;
flat in uvec3 vGlow;
flat in uvec3 vNear;
out vec4 o;

// The i-th ball of a list.
int ballAt(uvec3 list, int i) {
  return int((i < 8 ? list.y >> (i * 4) : list.z >> (i * 4 - 32)) & 15u);
}

float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

// Smooth union of two balls. Small balls merge over a shorter distance, or they would swell.
float join(float d, vec4 b, vec3 p) {
  float di = length(p - b.xyz) - b.w;
  float k = min(uK, b.w * .9);
  float h = clamp(.5 + .5 * (d - di) / k, 0., 1.);
  return mix(d, di, h) - k * h * (1. - h);
}

// The distance to every ball in the scene joined up, and to the closest one other than number "but".
vec2 mapAll(vec3 p, int but) {
  float d = 1e3, others = 1e3;
  for (int i = 0; i < uN; i++) {
    d = join(d, uB[i], p);
    if (i != but) others = min(others, length(p - uB[i].xyz) - uB[i].w);
  }
  return vec2(d, others);
}
// The same for only the balls that can be part of this tile's surface.
float map(vec3 p) {
  float d = 1e3;
  int n = int(vNear.x);
  for (int j = 0; j < n; j++) d = join(d, uB[ballAt(vNear, j)], p);
  return d;
}

const vec2 E = vec2(1., -1.) * .003;
vec3 normal(vec3 p) {
  return normalize(E.xyy * map(p + E.xyy) + E.yyx * map(p + E.yyx) + E.yxy * map(p + E.yxy) + E.xxx * map(p + E.xxx));
}
// The same for a ball on its own, where p is measured from its centre.
vec3 normalAlone(vec3 p) {
  return normalize(E.xyy * length(p + E.xyy) + E.yyx * length(p + E.yyx) + E.yxy * length(p + E.yxy) + E.xxx * length(p + E.xxx));
}

// The soft lime halo around each ball: bright at the edge, then a long fade with no visible end.
vec4 glow(vec2 uv) {
  float clear = 1.;
  int n = int(vGlow.x);
  for (int j = 0; j < n; j++) {
    int i = ballAt(vGlow, j);
    vec4 b = uB[i];
    float r = min(b.w, i == uHorizon ? .22 : .5);
    float d = max(length(uv - b.xy) - b.w, 0.) / r;
    if (d >= 2.4) continue;
    float fade = 1. - smoothstep(0., 2.4, d);
    clear *= 1. - (.16 * exp(-d * 7.) + .13 * exp(-d * 2.2)) * fade;
  }
  // A little grain stops the fade from banding on dark colours.
  float a = max(1. - clear + (hash(gl_FragCoord.xy) - .5) / 128. * smoothstep(0., .02, 1. - clear), 0.);
  // Mostly added to what's behind it, as light would be. Covering it up turns the blue to olive.
  return vec4(uLime * a, a * .35);
}

vec3 shade(vec3 n) {
  const vec3 V = vec3(0., 0., 1.);
  vec3 L = normalize(vec3(-.45, .7, .55));   // always lit from the top left
  float d = smoothstep(-.6, 1., dot(n, L));
  // The shadow: lifted toward lime so it stays light, with a long, soft fade into the lit side.
  vec3 c = mix(mix(uDeep, uMoss, .7), uDeep, smoothstep(-.11, .17, d));
  c = mix(c, mix(uDeep, uLime, .35), .45);
  c = mix(c, uLime, smoothstep(.05, .61, d));
  c = mix(c, uLight, smoothstep(.6, 1., d) * .75);

  // Reflections at the rim: teal from the lower right, lime light from above.
  float fresnel = pow(1. - max(n.z, 0.), 2.6);
  vec3 env = mix(uTeal, uLight, smoothstep(-.35, .6, dot(n.xy, normalize(vec2(-.6, .8)))));
  c = mix(c, env, fresnel * .7);

  float h = dot(n, normalize(L + V));
  return mix(c, uMist, smoothstep(.955, .975, h) * .9);
}

// The closing section's ball is so big that it reads as a planet, not as a glossy ball. It is dark,
// lit only along its edge, and fades into the footer's colour below.
vec3 horizon(vec2 uv) {
  vec4 ball = uB[uHorizon];
  // 0 at the edge, 1 where the middle of the ball meets the footer.
  float depth = max(ball.w - length(uv - ball.xy), 0.) / uShown;
  // Lime on the left, where the light comes from, and teal on the right.
  vec3 light = mix(uLime, uTeal, smoothstep(-.7, 1., uv.x * uRes.y / uRes.x));
  // Long fades with no visible end, all the way down to the footer.
  vec3 c = mix(uPitch, uMoss, exp(-depth * 2.2));
  c = mix(c, mix(uDeep, light, .5), exp(-depth / .16) * .6);
  c = mix(c, mix(light, uLight, .6), exp(-depth / .015) * .9);
  float above = clamp((uv.y + 1.) / uShown / .6, 0., 1.);
  c = mix(uPitch, c, above * (2. - above));
  // A little grain stops the dark fade from banding.
  return c + (hash(gl_FragCoord.xy) - .5) / 128. * above;
}

// A ball that no other ball is close enough to bend.
vec4 alone(vec2 uv, int i) {
  vec4 b = uB[i];
  vec2 q = uv - b.xy;
  float w = b.w + uPx * .2;
  vec3 c = i == uHorizon ? horizon(uv) : shade(normalAlone(vec3(q, sqrt(max(w * w - dot(q, q), 0.)))));
  return vec4(clamp(c, 0., 1.), 1.);
}

void main() {
  vec2 uv = (gl_FragCoord.xy * 2. - uRes) / uRes.y;
  uint kind = vTile.x;
  if (kind == ${GLOW}u) { o = glow(uv); return; }
  if (kind == ${SOLID}u) { o = alone(uv, int(vTile.y)); return; }
  int n = int(vNear.x);

  // The nearest ball outline, and the ball on top here if they didn't blend.
  float near = 1e3, top = -1e3;
  int hit = -1, nearest = 0;
  bool level = true;   // every ball that matters here is centred on the same plane
  int close = 0;       // how many balls matter here
  for (int j = 0; j < n; j++) {
    int i = ballAt(vNear, j);
    vec4 b = uB[i];
    vec2 q = uv - b.xy;
    float d = length(q) - b.w;
    if (d < near) { near = d; nearest = i; }
    if (d < uK * 1.5 + uPx * 2.) { close++; level = level && b.z == 0.; }
    float w = b.w + uPx * .2;
    float z = b.z + sqrt(max(w * w - dot(q, q), 0.));
    if (d < 0. && z > top) { top = z; hit = i; }
  }
  // On its own a ball ends at its outline. Blended ones swell a little past theirs.
  if (near > (close > 1 ? uK * .5 + uPx * 2. : uPx * 1.5)) { o = glow(uv); return; }

  if (hit >= 0) {
    vec4 b = uB[hit];
    vec3 p = vec3(uv, top);
    float others = 1e3;
    for (int j = 0; j < n; j++) {
      int i = ballAt(vNear, j);
      if (i != hit) others = min(others, length(p - uB[i].xyz) - uB[i].w);
    }
    // No other ball is close enough to change its shape, and it isn't the soft edge.
    if (others > uK * 1.5 && length(uv - b.xy) - b.w < -(hit == uHorizon ? uRim : uPx * 2.)) {
      o = alone(uv, hit);
      return;
    }
  }

  vec3 p;
  float md = 0.;
  bool found = false;
  if (level) {
    // The surface mirrors itself front to back, so the middle is the closest this pixel gets to it.
    float closest = map(vec3(uv, 0.));
    if (closest > uPx * 1.5) { o = glow(uv); return; }
    if (closest < -uPx * 2.) {
      // Blended balls stand a little proud of each other, so start above and step down (secant method).
      float above = max(top, 0.) + uK * .5;
      float d = map(vec3(uv, above)) - uPx * .2;
      float z = above - d;
      for (int i = 0; i < 12; i++) {
        float next = map(vec3(uv, z)) - uPx * .2;
        if (abs(next) < uPx * .05) { found = true; break; }
        float slope = clamp((d - next) / (above - z), .05, 1.);
        above = z;
        d = next;
        z = max(z - next / slope, 0.);
        if (z == above) break;
      }
      p = vec3(uv, z);
    }
  }
  if (!found) {
    // Raymarch straight down, remembering the closest approach for a soft edge. On the horizon the
    // edge is as soft as 56 steps leave it, which is part of its look.
    int last = level ? nearest : uHorizon;
    vec4 b = uB[last];
    vec2 q = uv - b.xy;
    float across = dot(q, q);
    // Once the ray is past all the other balls, only the last one is left to measure.
    bool past = level && close == 1;
    float z = 3.;
    md = 1e3;
    p = vec3(uv, z);
    for (int i = 0; i < 56; i++) {
      float d = sqrt(across + (z - b.z) * (z - b.z)) - b.w;
      if (!past) {
        if (level) d = map(vec3(uv, z));
        else {
          vec2 m = mapAll(vec3(uv, z), last);
          past = z < 0. && m.y - d > uK * 1.5;
          d = m.x;
        }
      }
      if (d < md) { md = d; p.z = z; }
      if (d < uPx * .25 || z < -21.) break;
      z -= d;
    }
  }
  float cover = 1. - smoothstep(uPx * .25, uPx * 1.5, md);
  if (cover <= 0.) { o = glow(uv); return; }
  bool huge = uHorizon >= 0 && length(p - uB[uHorizon].xyz) - uB[uHorizon].w < .01;
  o = vec4(clamp(huge ? horizon(uv) : shade(close == 1 ? normalAlone(p - uB[nearest].xyz) : normal(p)), 0., 1.), 1.);
  if (cover < 1.) o = mix(glow(uv), o, cover);
}`
