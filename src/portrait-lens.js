// Lens distances in metres. Photo mode aims at the chest, about .22 m
// in front of its far focus limit. Hold focus all the way to the muzzle.
export function nearLimit(focus) {
  return Math.max(.18, Math.min(1.16, focus - .83));
}

// Retain linear HDR colour, including local lighting, and the signed circle
// of confusion in pixels. Negative radii are closer than the subject.
export const exposePortrait = `
  uniform float nearLimit;
  void main() {
    float depth = distanceAt(at);
    float farBlur = max(0., 1. - focus / depth) * .012;
    float closeBlur = min(.021, max(0., nearLimit / depth - 1.) * .026);
    // A fine guard hair can sit over a background several metres away.
    // Focus on the fibre instead of letting the backdrop blur its colour.
    float radius = texture2D(photo, at).a < .5 ? 0. : (farBlur - closeBlur) / pixel.y;
    gl_FragColor = vec4(lightSurface(depth), radius);
  }
`;

// Gather a disc rather than a box. Filter wide taps over their footprint
// to avoid multiple sharp copies of distant headlights. Keep foreground
// taps out of the background sample, including the dog's ears and whiskers.
export function portraitLens(compact) {
  return `
    uniform sampler2D exposure;
    const int taps = ${compact ? 20 : 32};
    const mat2 spin = mat2(-.73737, .67549, -.67549, -.73737);
    vec3 defocus(vec4 center) {
      float radius = abs(center.a);
      if (radius < .55) return center.rgb;
      float level = clamp(log2(radius * .32), 0., 2.35);
      vec3 light = center.rgb;
      float weight = 1.;
      vec2 direction = vec2(1., 0.);
      for (int i = 1; i <= taps; i++) {
        float r = radius * sqrt(float(i) / float(taps));
        vec4 sampleLight = textureLod(exposure, at + direction * pixel * r, level);
        // Close objects spread across what is behind them. A bright sky
        // cannot spread across the sharp side of a dog's silhouette.
        float visible = center.a < 0. ? 1. : smoothstep(-.65, .8, sampleLight.a - .43*r);
        light += visible * sampleLight.rgb;
        weight += visible;
        direction = spin * direction;
      }
      return light / weight;
    }
    void main() {
      vec4 center = texture2D(exposure, at);
      vec3 colour = defocus(center);
      // Let nearby, out-of-focus leaves spread a soft fringe across the
      // edge, even where the central ray still hits the scene behind them.
      float reach = .021 / pixel.y;
      vec4 nearLight = vec4(0.);
      vec2 direction = vec2(.8, .6);
      for (int i = 0; i < 16; i++) {
        float t = (float(i)+.5)/16.;
        float r = reach * t;
        vec4 tap = textureLod(exposure, at + direction * pixel * r, clamp(log2(r*.53),0.,2.9));
        float spread = -tap.a;
        if (spread > max(r-.75, .8)) {
          float w = smoothstep(r-.75, r+.75, spread) * r*reach / (8.*spread*spread);
          nearLight += vec4(tap.rgb, 1.) * w;
        }
        direction = spin * direction;
      }
      float cover = min(.86,nearLight.a) * smoothstep(-2.5, .0, center.a);
      colour = mix(colour, nearLight.rgb / max(nearLight.a, .001), cover);
      develop(colour, distanceAt(at));
    }
  `;
}
