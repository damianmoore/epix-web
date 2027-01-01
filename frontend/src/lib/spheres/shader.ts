export const MAX_BALLS = 12

export const VERTEX = `#version 300 es
in vec2 p;
void main() { gl_Position = vec4(p, 0., 1.); }`

/**
 * Raymarched metaballs with a glossy, liquid surface.
 *
 * World space: y runs -1 (bottom) to 1 (top), x runs -aspect to aspect, and the camera looks
 * straight down -z. The colours are the style guide's, passed in from the CSS custom properties.
 * Everything that isn't a ball or its glow stays transparent: the backdrop behind is plain CSS.
 */
export const FRAGMENT = `#version 300 es
precision highp float;
#define MAX ${MAX_BALLS}
uniform vec2 uRes;
uniform float uPx;      // world units per device pixel
uniform vec4 uB[MAX];   // xyz, radius
uniform int uN;
uniform int uHorizon;   // the ball drawn as a horizon, or -1
uniform float uShown;   // how much of the horizon shows once it has risen
uniform float uK;
uniform vec3 uLight;
uniform vec3 uLime;
uniform vec3 uDeep;
uniform vec3 uMoss;
uniform vec3 uTeal;
uniform vec3 uMist;
uniform vec3 uPitch;
out vec4 o;

float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

// Smooth union of every ball. Small balls merge over a shorter distance, or they would swell.
float map(vec3 p) {
  float d = 1e3;
  for (int i = 0; i < MAX; i++) {
    if (i >= uN) break;
    float di = length(p - uB[i].xyz) - uB[i].w;
    float k = min(uK, uB[i].w * .9);
    float h = clamp(.5 + .5 * (d - di) / k, 0., 1.);
    d = mix(d, di, h) - k * h * (1. - h);
  }
  return d;
}

vec3 normal(vec3 p) {
  const vec2 e = vec2(1., -1.) * .003;
  return normalize(e.xyy * map(p + e.xyy) + e.yyx * map(p + e.yyx) + e.yxy * map(p + e.yxy) + e.xxx * map(p + e.xxx));
}

// The soft lime halo around each ball: bright at the edge, then a long fade with no visible end.
vec4 glow(vec2 uv) {
  float clear = 1.;
  for (int i = 0; i < MAX; i++) {
    if (i >= uN) break;
    float r = min(uB[i].w, i == uHorizon ? .22 : .5);
    float d = max(length(uv - uB[i].xy) - uB[i].w, 0.) / r;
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

void main() {
  vec2 uv = (gl_FragCoord.xy * 2. - uRes) / uRes.y;
  vec4 bg = glow(uv);

  float near = 1e3;
  for (int i = 0; i < MAX; i++) {
    if (i >= uN) break;
    near = min(near, length(uv - uB[i].xy) - uB[i].w);
  }
  if (near > uK * .5 + uPx * 2.) { o = bg; return; }

  // Orthographic march down -z, remembering the closest approach for a soft edge.
  vec3 ro = vec3(uv, 3.);
  float t = 0., md = 1e3, mt = 0.;
  for (int i = 0; i < 56; i++) {
    float d = map(ro - vec3(0., 0., t));
    if (d < md) { md = d; mt = t; }
    if (d < uPx * .25 || t > 24.) break;
    t += d;
  }
  float cover = 1. - smoothstep(uPx * .25, uPx * 1.5, md);
  if (cover <= 0.) { o = bg; return; }
  vec3 p = ro - vec3(0., 0., mt);
  bool huge = uHorizon >= 0 && length(p - uB[uHorizon].xyz) - uB[uHorizon].w < .01;
  vec3 c = huge ? horizon(uv) : shade(normal(p));
  o = mix(bg, vec4(clamp(c, 0., 1.), 1.), cover);
}`
