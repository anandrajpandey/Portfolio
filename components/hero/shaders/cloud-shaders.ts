/**
 * Bug-Free Volumetric Atmospheric Cloud Shaders (GLSL)
 * -------------------------------------------------------------------
 * Uses hardware-filtered seamless Perlin-Worley cloud texture (`uCloudTex`)
 * with dual-octave organic billowing, screen-space cursor alignment (zero
 * coordinate mismatch or plane-edge clipping), smooth directional upper-right
 * warm amber/signal-orange (#FF4D00 / #FF8C42) rim lighting, and clean
 * peripheral dissolution into #0A0A0B.
 */

export const cloudVertexShader = /* glsl */ `
  varying vec2 vUv;
  varying vec2 vScreenUv;

  void main() {
    vUv = uv;
    vec4 clipPos = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    vScreenUv = clipPos.xy / max(clipPos.w, 0.0001) * 0.5 + 0.5;
    gl_Position = clipPos;
  }
`;

export const cloudFragmentShader = /* glsl */ `
  precision highp float;

  varying vec2 vUv;
  varying vec2 vScreenUv;

  uniform sampler2D uCloudTex;
  uniform float uTime;
  uniform vec2 uResolution;
  uniform vec2 uCursorNdc;
  uniform vec2 uCursorVel;
  uniform float uCursorSpeed;
  uniform float uLayerRole; // 0=backdrop sky, 1=deep deck, 2=left bank, 3=right bank, 4=foreground wisps
  uniform float uOpacity;
  uniform float uDriftSpeed;
  uniform float uScale;
  uniform float uSeed;
  uniform float uWarmth;
  uniform float uReducedMotion;

  float hashStatic(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  // Smooth two-octave Perlin-Worley cloud density lookup (zero tiling seams)
  float sampleCloud(vec2 p, float t) {
    vec4 n1 = texture2D(uCloudTex, p + vec2(t * 0.018, t * 0.005));
    // Gentle internal billowing warp driven by Perlin + detail channels
    vec2 warp = (n1.rb - 0.5) * 0.24;
    vec4 n2 = texture2D(uCloudTex, p * 1.92 + warp + vec2(-t * 0.013, t * 0.009));
    vec4 n3 = texture2D(uCloudTex, p * 3.65 - warp * 0.5 + vec2(t * 0.009, -t * 0.006));

    // Blend billowy cumulus domes (a) with misty Perlin (r) and soft wisps (b)
    float base = n1.a * 0.56 + n2.a * 0.30 + n3.b * 0.14;
    return clamp(base, 0.0, 1.0);
  }

  void main() {
    float t = uTime * mix(1.0, 0.14, uReducedMotion);
    float aspect = uResolution.x / max(uResolution.y, 1.0);

    // Use screen-space UV for seamless framing & accurate cursor interaction
    vec2 suv = vScreenUv;
    vec2 sc = suv * 2.0 - 1.0;

    // === LAYER 0: DEEP OBSIDIAN SKY + UPPER-RIGHT WARM DIFFUSED ATMOSPHERE ===
    if (uLayerRole < 0.5) {
      vec3 obsidian = vec3(0.039, 0.039, 0.043); // #0A0A0B
      vec3 deepSlate = vec3(0.072, 0.074, 0.086);
      vec3 warmAmber = vec3(1.0, 0.52, 0.24);    // #FF853D
      vec3 signalOrange = vec3(1.0, 0.302, 0.0); // #FF4D00

      // Upper-right diffused volumetric light haze
      vec2 lightOrigin = vec2(0.86, 0.90);
      vec2 dLight = (suv - lightOrigin) * vec2(aspect * 0.72, 1.0);
      float distLight = length(dLight);

      float haze = texture2D(uCloudTex, suv * vec2(aspect * 0.45, 0.45) + vec2(-t * 0.007, t * 0.004)).r;
      float sunBeam = exp(-distLight * 1.85) * (0.58 + 0.42 * haze);
      float wideGlow = exp(-distLight * 0.88) * 0.22;

      // Soft dark atmospheric glow cradling the central figure
      float centerLift = exp(-length((suv - vec2(0.54, 0.48)) * vec2(aspect * 0.78, 1.15)) * 1.9);

      vec3 col = mix(obsidian, deepSlate, centerLift * 0.55 + haze * 0.18);
      col += mix(signalOrange, warmAmber, 0.56) * (sunBeam * 0.34 + wideGlow * 0.16);

      // Clean static dither (eliminates 8-bit banding without TV-static flicker)
      col += (hashStatic(gl_FragCoord.xy) - 0.5) * 0.009;

      // Seamless bottom blend into #0A0A0B for KineticMarquee
      float bottomFade = smoothstep(0.0, 0.16, suv.y);
      col = mix(obsidian, col, bottomFade);

      gl_FragColor = vec4(col, 1.0);
      return;
    }

    // === VOLUMETRIC CLOUD LAYERS (1..4) ===
    // Plane-local UV drives parallax drift cleanly while screen-space UV drives envelopes & cursor
    vec2 p = vec2((vUv.x - 0.5) * aspect, vUv.y - 0.5) * uScale;
    p += vec2(uSeed * 0.37, uSeed * 0.21);
    p += vec2(t * uDriftSpeed, t * uDriftSpeed * 0.26);

    // Smooth, singularity-free cursor proximity field in screen space
    vec2 cursorUv = uCursorNdc * 0.5 + 0.5;
    vec2 toCursor = (suv - cursorUv) * vec2(aspect, 1.0);
    float distSq = dot(toCursor, toCursor);
    float cursorField = exp(-distSq * (uLayerRole > 3.5 ? 6.2 : 3.2));

    // Gentle, butter-smooth parting & subtle drift around pointer (no harsh pinch)
    float interactStrength = (uLayerRole > 3.5 ? 0.16 : 0.055) * (0.5 + min(uCursorSpeed * 0.9, 0.9));
    vec2 smoothPush = toCursor * exp(-distSq * 2.4);
    p -= (smoothPush * 0.45 + uCursorVel * 0.18) * cursorField * interactStrength;

    float density = sampleCloud(p, t);

    // Smooth directional lighting derivative toward upper-right warm light source
    vec2 lightStep = normalize(vec2(0.78, 0.62)) * 0.048;
    float densityLit = sampleCloud(p + lightStep, t);
    float slope = clamp((density - densityLit) * 4.2 + 0.35, 0.0, 1.0);
    float crown = smoothstep(0.38, 0.82, density);

    // Soft screen-space envelopes so cloud banks naturally frame the central figure with ZERO edge seams
    float envelope = 1.0;
    if (uLayerRole > 0.5 && uLayerRole < 1.5) {
      // Layer 1: Deep expansive atmospheric cumulus deck
      float xSoft = smoothstep(1.18, 0.25, abs(sc.x));
      float ySoft = smoothstep(-1.02, -0.18, sc.y) * smoothstep(1.12, 0.15, sc.y);
      envelope = xSoft * ySoft;
    } else if (uLayerRole > 1.5 && uLayerRole < 2.5) {
      // Layer 2: Left mid-ground cumulus bank framing the left periphery
      vec2 dLeft = (suv - vec2(0.14, 0.44)) * vec2(aspect * 0.68, 1.08);
      envelope = exp(-dot(dLeft, dLeft) * 1.95);
      // Keep center sculpture breathing room crisp
      float centerCarve = smoothstep(0.16, 0.56, length((suv - vec2(0.54, 0.48)) * vec2(aspect, 1.0)));
      envelope *= mix(0.32, 1.0, centerCarve);
    } else if (uLayerRole > 2.5 && uLayerRole < 3.5) {
      // Layer 3: Right mid-ground cumulus bank catching upper-right amber rim light
      vec2 dRight = (suv - vec2(0.86, 0.50)) * vec2(aspect * 0.68, 1.05);
      envelope = exp(-dot(dRight, dRight) * 1.88);
      float centerCarve = smoothstep(0.16, 0.56, length((suv - vec2(0.50, 0.48)) * vec2(aspect, 1.0)));
      envelope *= mix(0.34, 1.0, centerCarve);
    } else {
      // Layer 4: Soft foreground translucent wispy mist across bottom & outer corners
      float lowerMist = smoothstep(0.68, 0.06, suv.y);
      float cornerMist = smoothstep(0.28, 0.94, length(sc * vec2(0.95, 0.88)));
      envelope = max(lowerMist * 0.78, cornerMist * 0.52);
      // Gently part foreground wisps under the cursor
      envelope *= (1.0 - cursorField * 0.48);
    }

    // Soft organic cloud silhouette
    float alpha = smoothstep(0.34, 0.78, density) * envelope;

    // Smooth peripheral & bottom dissolution into #0A0A0B
    float edgeSoft = smoothstep(1.22, 0.58, length(sc * vec2(0.92, 0.95)));
    float bottomDissolve = smoothstep(0.0, 0.20, suv.y);
    float topDissolve = smoothstep(1.0, 0.85, suv.y);
    alpha *= mix(0.38, 1.0, edgeSoft) * bottomDissolve * mix(0.55, 1.0, topDissolve);

    // Moody obsidian/charcoal undersides + soft upper-right warm amber/signal-orange rim lighting
    vec3 obsidianShadow = vec3(0.045, 0.046, 0.052);
    vec3 stormCharcoal = vec3(0.135, 0.139, 0.154);
    vec3 mistSilver = vec3(0.32, 0.33, 0.36);
    vec3 warmAmber = vec3(1.0, 0.55, 0.27);    // #FF8C42
    vec3 signalOrange = vec3(1.0, 0.302, 0.0); // #FF4D00

    float lightExposure = smoothstep(-0.55, 0.95, sc.x * 0.72 + sc.y * 0.62);
    vec3 col = mix(obsidianShadow, stormCharcoal, smoothstep(0.30, 0.74, density));
    col = mix(col, mistSilver, crown * slope * 0.36);

    float rimAmt = slope * crown * (0.22 + 0.92 * lightExposure) * uWarmth;
    col += mix(signalOrange, warmAmber, 0.54) * rimAmt * 0.72;

    // Gentle warm amber catchlight when pointer glides through foreground mist
    if (uLayerRole > 3.5) {
      float hoverWarmth = cursorField * (0.3 + min(uCursorSpeed * 1.4, 0.9)) * smoothstep(0.30, 0.76, density);
      col += warmAmber * hoverWarmth * 0.38;
    }

    gl_FragColor = vec4(col, clamp(alpha * uOpacity, 0.0, 1.0));
  }
`;
