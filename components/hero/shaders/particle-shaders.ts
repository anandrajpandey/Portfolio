/**
 * Real-Time GPGPU Particle Morphogenesis & Matte Mineral Render Shaders (GLSL)
 * ---------------------------------------------------------------------------
 * Supports seamless cyclical transformation:
 *   Hero Character -> Dense Cloud ("AWS" 2s -> "BACKEND" 2s -> "WEB DESIGN" 2s) -> Hero Character
 * while preserving full real-time cursor scatter, swirl, velocity wake, and warm amber/orange glow!
 */

export const simPassthroughVertexShader = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

export const velocityFragmentShader = /* glsl */ `
  precision highp float;

  varying vec2 vUv;

  uniform sampler2D uPosTex;
  uniform sampler2D uVelTex;
  uniform sampler2D uTargetATex;
  uniform sampler2D uTargetBTex;
  uniform sampler2D uGrainTex;

  uniform float uMorphMix;      // 0..1 smooth blend from TargetA -> TargetB
  uniform float uMorphPulse;    // 0..1 vortex swirl & warm transition energy during morphs
  uniform float uCloudBlend;    // 0 = Hero Sculpture, 1 = Dense Cloud Showcase
  uniform float uTime;
  uniform float uDelta;
  uniform vec3 uMouseWorld;
  uniform vec3 uMouseVel;
  uniform float uMouseActive;
  uniform float uReducedMotion;

  vec3 hash33(vec3 p) {
    p = fract(p * vec3(0.1031, 0.1030, 0.0973));
    p += dot(p, p.yxz + 33.33);
    return fract((p.xxy + p.yxx) * p.zyx) * 2.0 - 1.0;
  }

  float vnoise(vec3 p) {
    vec3 i = floor(p);
    vec3 f = fract(p);
    vec3 u = f * f * (3.0 - 2.0 * f);

    float n000 = dot(hash33(i + vec3(0.0, 0.0, 0.0)), f - vec3(0.0, 0.0, 0.0));
    float n100 = dot(hash33(i + vec3(1.0, 0.0, 0.0)), f - vec3(1.0, 0.0, 0.0));
    float n010 = dot(hash33(i + vec3(0.0, 1.0, 0.0)), f - vec3(0.0, 1.0, 0.0));
    float n110 = dot(hash33(i + vec3(1.0, 1.0, 0.0)), f - vec3(1.0, 1.0, 0.0));
    float n001 = dot(hash33(i + vec3(0.0, 0.0, 1.0)), f - vec3(0.0, 0.0, 1.0));
    float n101 = dot(hash33(i + vec3(1.0, 0.0, 1.0)), f - vec3(1.0, 0.0, 1.0));
    float n011 = dot(hash33(i + vec3(0.0, 1.0, 1.0)), f - vec3(0.0, 1.0, 1.0));
    float n111 = dot(hash33(i + vec3(1.0, 1.0, 1.0)), f - vec3(1.0, 1.0, 1.0));

    float nx00 = mix(n000, n100, u.x);
    float nx10 = mix(n010, n110, u.x);
    float nx01 = mix(n001, n101, u.x);
    float nx11 = mix(n011, n111, u.x);

    return mix(mix(nx00, nx10, u.y), mix(nx01, nx11, u.y), u.z);
  }

  vec3 curlField(vec3 p) {
    float e = 0.14;
    float nx1 = vnoise(p + vec3(0.0, e, 0.0));
    float nx2 = vnoise(p - vec3(0.0, e, 0.0));
    float ny1 = vnoise(p + vec3(0.0, 0.0, e));
    float ny2 = vnoise(p - vec3(0.0, 0.0, e));
    float nz1 = vnoise(p + vec3(e, 0.0, 0.0));
    float nz2 = vnoise(p - vec3(e, 0.0, 0.0));

    return vec3(
      (nx1 - nx2) - (ny1 - ny2),
      (ny1 - ny2) - (nz1 - nz2),
      (nz1 - nz2) - (nx1 - nx2)
    ) / (2.0 * e);
  }

  void main() {
    vec4 posData = texture2D(uPosTex, vUv);
    vec4 velData = texture2D(uVelTex, vUv);
    vec4 targetA = texture2D(uTargetATex, vUv);
    vec4 targetB = texture2D(uTargetBTex, vUv);
    vec4 grainData = texture2D(uGrainTex, vUv);

    vec3 pos = posData.xyz;
    vec3 vel = velData.xyz;
    float heat = velData.w;

    vec3 home = mix(targetA.xyz, targetB.xyz, uMorphMix);
    float metaW = mix(targetA.w, targetB.w, uMorphMix);
    float phase = grainData.z;
    float stray = grainData.w;

    float dt = clamp(uDelta, 0.004, 0.033);
    float motionScale = mix(1.0, 0.16, uReducedMotion);

    // Distinguish crisp showcase typography inside cloud (metaW > 0.72) from billowing cloud shell
    float isShowcaseText = smoothstep(0.68, 0.88, metaW) * uCloudBlend;
    float isCloudShell = (1.0 - isShowcaseText) * uCloudBlend;
    float heroPorosity = metaW * (1.0 - uCloudBlend);

    // Organic curl-noise turbulence:
    // - Tight on hero face/body & crisp on showcase typography ("AWS", "BACKEND", "WEB DESIGN")
    // - Lush & billowing on the dense 3D cloud shell surrounding the typography!
    vec3 curl = curlField(home * 1.35 + vec3(uTime * 0.24, -uTime * 0.17, phase * 0.22));
    float idleAmp =
      ((0.012 + heroPorosity * 0.075 + stray * 0.12) * (1.0 - uCloudBlend) +
       (0.115 * isCloudShell + 0.010 * isShowcaseText)) * motionScale;

    vec3 idleTarget = home + curl * idleAmp;
    idleTarget.y += sin(uTime * 0.72 + phase) * (0.010 + isCloudShell * 0.055 + stray * 0.06) * motionScale;
    idleTarget.x += cos(uTime * 0.54 + phase * 1.3) * (0.010 + isCloudShell * 0.065) * motionScale;

    // Snappy spring convergence on showcase text so 2s intervals lock sharply & legibly
    float springK = mix(
      mix(11.0, 5.4, heroPorosity * 0.6 + stray * 0.4),
      mix(8.5, 22.0, isShowcaseText),
      uCloudBlend
    );

    vec3 force = (idleTarget - pos) * springK;

    // Organic 3D vortex swirl impulse during active morph transitions
    if (uMorphPulse > 0.01 && uReducedMotion < 0.5) {
      vec3 swirlAxis = vec3(-pos.y * 0.45, pos.x * 0.35, sin(phase * 2.1) * 0.35);
      force += (curl * 4.8 + swirlAxis * 2.6) * uMorphPulse;
    }

    // Real-time cursor scattering, vortex swirl, and velocity wake
    float cursorHeatImpulse = 0.0;
    if (uMouseActive > 0.5 && uReducedMotion < 0.5) {
      vec3 delta = pos - uMouseWorld;
      float distXY = length(delta.xy);
      float zFalloff = exp(-abs(delta.z) * 0.62);
      float mouseSpeed = length(uMouseVel.xy);
      float radius = 0.65 + min(mouseSpeed * 0.12, 0.36);

      if (distXY < radius) {
        float t = 1.0 - distXY / radius;
        float influence = t * t * (3.0 - 2.0 * t) * zFalloff;

        vec2 radialDir = distXY > 0.001 ? normalize(delta.xy) : vec2(cos(phase), sin(phase));
        vec2 swirlDir = vec2(-radialDir.y, radialDir.x);

        vec3 scatterForce = vec3(radialDir * (12.5 + mouseSpeed * 2.4), (sin(phase * 3.1) * 0.65 + 0.25) * 4.5);
        vec3 swirlForce = vec3(swirlDir * (6.8 + mouseSpeed * 1.8), 0.0);
        vec3 wakeForce = vec3(uMouseVel.xy * 2.85, -mouseSpeed * 0.35);
        vec3 turbForce = curl * (5.0 + mouseSpeed * 1.5);

        force += (scatterForce + swirlForce + wakeForce + turbForce) * influence;
        cursorHeatImpulse = influence * (0.72 + min(mouseSpeed * 0.22, 0.65));
      }
    }

    vel += force * dt;
    float dampingBase = mix(mix(0.045, 0.095, heroPorosity), mix(0.08, 0.018, isShowcaseText), uCloudBlend);
    vel *= pow(dampingBase, dt);

    float speed = length(vel);
    if (speed > 9.5) {
      vel = (vel / speed) * 9.5;
    }

    // Warm amber/signal-orange heat reacts to cursor displacement AND subtle morphing motion
    float dispDist = length(pos - home);
    float morphHeat = uMorphPulse * (0.42 + isShowcaseText * 0.36);
    float targetHeat = clamp(cursorHeatImpulse + morphHeat + dispDist * 1.25 + speed * 0.18, 0.0, 1.0);
    float heatRate = targetHeat > heat ? 10.5 : 3.2;
    heat = mix(heat, targetHeat, clamp(dt * heatRate, 0.0, 1.0));

    gl_FragColor = vec4(vel, heat);
  }
`;

export const positionFragmentShader = /* glsl */ `
  precision highp float;

  varying vec2 vUv;

  uniform sampler2D uPosTex;
  uniform sampler2D uVelTex;
  uniform float uDelta;

  void main() {
    vec4 posData = texture2D(uPosTex, vUv);
    vec4 velData = texture2D(uVelTex, vUv);

    float dt = clamp(uDelta, 0.004, 0.033);
    vec3 nextPos = posData.xyz + velData.xyz * dt;

    gl_FragColor = vec4(nextPos, posData.w);
  }
`;

export const particleVertexShader = /* glsl */ `
  precision highp float;

  attribute vec2 aRefUv;
  attribute vec4 aNormalMeta; // nx, ny, nz, sculpturalAO
  attribute vec4 aGrainMeta;  // grainSize, shadeVar, driftPhase, strayWeight

  uniform sampler2D uPosTex;
  uniform sampler2D uVelTex;
  uniform sampler2D uTargetATex;
  uniform sampler2D uTargetBTex;
  uniform float uMorphMix;
  uniform float uCloudBlend;
  uniform float uPixelRatio;
  uniform float uViewportHeight;
  uniform float uTime;

  varying float vHeat;
  varying float vLit;
  varying float vRim;
  varying float vPorosity;
  varying float vGrainSeed;
  varying float vStray;
  varying float vLowerFade;
  varying float vShowcaseText;
  varying float vCloudShell;

  void main() {
    vec4 posData = texture2D(uPosTex, aRefUv);
    vec4 velData = texture2D(uVelTex, aRefUv);
    vec4 targetA = texture2D(uTargetATex, aRefUv);
    vec4 targetB = texture2D(uTargetBTex, aRefUv);

    vec3 localPos = posData.xyz;
    float metaW = mix(targetA.w, targetB.w, uMorphMix);
    float heat = velData.w;

    vec3 worldPos = (modelMatrix * vec4(localPos, 1.0)).xyz;
    vec3 normalDir = normalize(mat3(modelMatrix) * aNormalMeta.xyz);
    float baseShade = aNormalMeta.w;

    vec3 keyLightDir = normalize(vec3(0.74, 0.56, 0.44));
    vec3 fillLightDir = normalize(vec3(-0.65, 0.25, 0.52));

    float keyDot = max(dot(normalDir, keyLightDir), 0.0);
    float fillDot = max(dot(normalDir, fillLightDir), 0.0);

    // 1. Hero sculptural chiaroscuro shading
    float diffuse = pow(keyDot, 1.15) * 0.84 + fillDot * 0.14;
    float heroLit = clamp(baseShade * (0.28 + diffuse * 0.96), 0.0, 1.0);

    // 2. Dense Cloud Showcase shading: moody smoky cumulus shell + luminous crisp text ("AWS", "BACKEND", "WEB DESIGN")
    float isText = smoothstep(0.68, 0.88, metaW) * uCloudBlend;
    float isCloud = (1.0 - isText) * uCloudBlend;
    float cloudLit = mix(
      clamp(0.16 + metaW * 0.82 + smoothstep(-0.8, 1.2, localPos.x * 0.55 + localPos.y * 0.55) * 0.24, 0.10, 0.62),
      0.98,
      isText
    );

    vLit = mix(heroLit, cloudLit, uCloudBlend);

    vec3 viewDir = normalize(cameraPosition - worldPos);
    float fresnel = pow(1.0 - max(dot(normalDir, viewDir), 0.0), 2.2);
    vRim = mix(fresnel * smoothstep(0.05, 0.78, keyDot), isText * 0.35 + isCloud * 0.22, uCloudBlend);

    vHeat = heat;
    vPorosity = mix(metaW, isCloud * 0.55, uCloudBlend);
    vGrainSeed = aGrainMeta.y;
    vStray = aGrainMeta.w * (1.0 - isText);
    vShowcaseText = isText;
    vCloudShell = isCloud;
    vLowerFade = mix(smoothstep(-2.45, -1.65, localPos.y), 1.0, uCloudBlend);

    vec4 mvPosition = viewMatrix * vec4(worldPos, 1.0);
    gl_Position = projectionMatrix * mvPosition;

    // Slightly softer cloud puffs vs razor-crisp fine grains for showcase typography
    float roleSize = mix(1.0, mix(1.22, 0.92, isText), uCloudBlend);
    float basePoint = aGrainMeta.x * roleSize * (uViewportHeight * 0.00245) * uPixelRatio;
    float heatExpand = 1.0 + heat * 0.26;
    float distScale = 5.4 / max(-mvPosition.z, 1.2);
    gl_PointSize = clamp(basePoint * heatExpand * distScale, 1.2, 5.2 * uPixelRatio);
  }
`;

/**
 * Fallback vertex shader when float FBOs are unavailable on legacy/software GPUs.
 */
export const particleFallbackVertexShader = /* glsl */ `
  precision highp float;

  attribute vec4 aHomePos;
  attribute vec4 aNormalMeta;
  attribute vec4 aGrainMeta;

  uniform float uPixelRatio;
  uniform float uViewportHeight;
  uniform float uTime;
  uniform vec3 uMouseWorld;
  uniform vec3 uMouseVel;
  uniform float uMouseActive;
  uniform float uReducedMotion;

  varying float vHeat;
  varying float vLit;
  varying float vRim;
  varying float vPorosity;
  varying float vGrainSeed;
  varying float vStray;
  varying float vLowerFade;
  varying float vShowcaseText;
  varying float vCloudShell;

  void main() {
    vec3 pos = aHomePos.xyz;
    float porosity = aHomePos.w;
    float phase = aGrainMeta.z;
    float stray = aGrainMeta.w;
    float mScale = mix(1.0, 0.16, uReducedMotion);

    float driftAmp = (0.008 + porosity * 0.065 + stray * 0.12) * mScale;
    pos.x += sin(uTime * 0.85 + phase + pos.y * 2.1) * driftAmp;
    pos.y += cos(uTime * 0.72 + phase * 1.4 + pos.x * 1.8) * driftAmp;
    pos.z += sin(uTime * 0.64 + phase * 0.7) * driftAmp * 0.8;

    float heat = 0.0;
    if (uMouseActive > 0.5 && uReducedMotion < 0.5) {
      vec3 delta = pos - uMouseWorld;
      float d = length(delta.xy);
      float radius = 0.82;
      if (d < radius) {
        float t = 1.0 - d / radius;
        float inf = t * t * (3.0 - 2.0 * t);
        vec2 dir = d > 0.001 ? normalize(delta.xy) : vec2(cos(phase), sin(phase));
        vec2 swirl = vec2(-dir.y, dir.x);
        pos.xy += (dir * 0.42 + swirl * 0.24 + uMouseVel.xy * 0.12) * inf;
        pos.z += sin(phase * 3.0) * 0.22 * inf;
        heat = inf;
      }
    }

    vec3 worldPos = (modelMatrix * vec4(pos, 1.0)).xyz;
    vec3 normalDir = normalize(mat3(modelMatrix) * aNormalMeta.xyz);
    vec3 keyLightDir = normalize(vec3(0.74, 0.56, 0.44));
    float keyDot = max(dot(normalDir, keyLightDir), 0.0);

    float diffuse = pow(keyDot, 1.15) * 0.84 + 0.10;
    vLit = clamp(aNormalMeta.w * (0.28 + diffuse * 0.96), 0.0, 1.0);
    vec3 viewDir = normalize(cameraPosition - worldPos);
    float fresnel = pow(1.0 - max(dot(normalDir, viewDir), 0.0), 2.2);
    vRim = fresnel * smoothstep(0.05, 0.78, keyDot);

    vHeat = heat;
    vPorosity = porosity;
    vGrainSeed = aGrainMeta.y;
    vStray = stray;
    vShowcaseText = 0.0;
    vCloudShell = 0.0;
    vLowerFade = smoothstep(-2.45, -1.65, pos.y);

    vec4 mvPosition = viewMatrix * vec4(worldPos, 1.0);
    gl_Position = projectionMatrix * mvPosition;

    float basePoint = aGrainMeta.x * (uViewportHeight * 0.00245) * uPixelRatio;
    float distScale = 5.4 / max(-mvPosition.z, 1.2);
    gl_PointSize = clamp(basePoint * (1.0 + heat * 0.28) * distScale, 1.2, 4.8 * uPixelRatio);
  }
`;

export const particleFragmentShader = /* glsl */ `
  precision highp float;

  varying float vHeat;
  varying float vLit;
  varying float vRim;
  varying float vPorosity;
  varying float vGrainSeed;
  varying float vStray;
  varying float vLowerFade;
  varying float vShowcaseText;
  varying float vCloudShell;

  void main() {
    vec2 c = gl_PointCoord - 0.5;
    float angle = atan(c.y, c.x);
    float wobble = 0.052 * sin(angle * 3.0 + vGrainSeed * 18.0);
    float dist = length(c) + wobble;

    if (dist > 0.5) discard;

    float mask = smoothstep(0.5, mix(0.14, 0.06, vCloudShell), dist);

    vec3 shadowCol = vec3(0.135, 0.138, 0.152);
    vec3 midAsh = vec3(0.42, 0.43, 0.46);
    vec3 warmSilver = vec3(0.722, 0.718, 0.698);
    vec3 boneWhite = vec3(0.955, 0.950, 0.930);

    vec3 resting = mix(shadowCol, midAsh, smoothstep(0.05, 0.45, vLit));
    resting = mix(resting, warmSilver, smoothstep(0.38, 0.74, vLit));
    resting = mix(resting, boneWhite, smoothstep(0.68, 0.98, vLit));
    resting *= 0.87 + vGrainSeed * 0.24;

    vec3 sunlitAmber = vec3(1.0, 0.50, 0.21);
    vec3 signalOrange = vec3(1.0, 0.302, 0.0);

    // Subtle warm sunlit edge on hero & dense cloud, crisp luminous bone-amber on showcase text
    resting = mix(resting, mix(boneWhite, sunlitAmber, 0.44), vRim * 0.44);
    resting = mix(resting, mix(boneWhite, sunlitAmber, 0.22), vShowcaseText * 0.65);

    // Active cursor / morph heat reaction
    vec3 displacedCol = mix(sunlitAmber, signalOrange, smoothstep(0.38, 0.95, vHeat));
    vec3 finalCol = mix(resting, displacedCol, smoothstep(0.08, 0.76, vHeat));

    // Balanced opacity: moody dense cloud behind, razor-crisp showcase typography in front
    float baseAlpha = mix(0.84, 0.40, vPorosity * 0.7 + vStray * 0.35);
    baseAlpha = mix(baseAlpha, 0.46, vCloudShell * 0.78);
    baseAlpha = mix(baseAlpha, 0.96, vShowcaseText);

    float alpha = mask * baseAlpha * mix(0.28, 1.0, vLowerFade);
    alpha *= mix(1.0, 0.9, vHeat * 0.3);

    if (alpha < 0.015) discard;

    gl_FragColor = vec4(finalCol, alpha);
  }
`;
