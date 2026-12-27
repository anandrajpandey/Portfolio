import * as THREE from "three";

export interface SampledFigureData {
  size: number; // Texture side length (256 => 65,536 particles)
  count: number;
  homePositions: Float32Array; // RGBA: x, y, z, edgePorosity (0..1)
  normalMeta: Float32Array; // RGBA: nx, ny, nz, sculpturalAO (0..1)
  grainMeta: Float32Array; // RGBA: grainSize, shadeVar, driftPhase, strayWeight
  uvCoords: Float32Array; // Reference UVs into NxN GPGPU textures
  directPositions: Float32Array; // XYZ for fallback / bounding sphere
}

export interface CloudShowcaseMorphSet {
  aws: Float32Array; // RGBA: x, y, z, role (0..0.45 = cloud billow, 0.85..1.0 = luminous text)
  backend: Float32Array;
  webDesign: Float32Array;
}

function createRng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s += 0x6d2b79f5;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t ^= t + Math.imul(t ^ (t >>> 7), 61 | t);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * High-Detail Sculptural 3D Matte-Mineral Bust Sampler (65,536 GPU particles)
 * Classical 3/4-turned draped bust extending gracefully to the lower hero edge.
 */
export function buildDetailedSculptedFigure(
  textureSize: number = 256,
): SampledFigureData {
  const count = textureSize * textureSize;
  const homePositions = new Float32Array(count * 4);
  const normalMeta = new Float32Array(count * 4);
  const grainMeta = new Float32Array(count * 4);
  const uvCoords = new Float32Array(count * 2);
  const directPositions = new Float32Array(count * 3);

  const rand = createRng(918273);

  const headYaw = -0.44;
  const headPitch = -0.05;
  const cosYaw = Math.cos(headYaw);
  const sinYaw = Math.sin(headYaw);
  const cosPitch = Math.cos(headPitch);
  const sinPitch = Math.sin(headPitch);

  const torsoYaw = -0.18;
  const cosTY = Math.cos(torsoYaw);
  const sinTY = Math.sin(torsoYaw);

  const evalHeadSurface = (u: number, phi: number) => {
    const sinPhi = Math.sin(phi);
    const cosPhi = Math.cos(phi);

    let hx = sinPhi * Math.cos(u) * 0.5;
    let hy = cosPhi * 0.68;
    let hz = sinPhi * Math.sin(u) * 0.56;

    if (hy > 0.08) {
      const topT = Math.min(1, (hy - 0.08) / 0.6);
      hz -= topT * 0.075 * (hz < 0 ? 1.3 : 0.4);
      hx *= 1.0 - topT * 0.06;
    } else {
      const jawT = Math.min(1, Math.abs(hy - 0.08) / 0.76);
      const jawCurve = Math.pow(jawT, 1.35);
      hx *= 1.0 - jawCurve * 0.34;
      hz *= 1.0 - jawCurve * 0.14;
      const jawAngle =
        Math.exp(-Math.pow((hy + 0.34) / 0.12, 2)) *
        Math.exp(-Math.pow((Math.abs(hx) - 0.28) / 0.11, 2));
      hx += Math.sign(hx) * jawAngle * 0.032;
    }

    let ao = 0.74;

    if (hz > 0.08) {
      const frontMask = THREE.MathUtils.smoothstep(hz, 0.08, 0.32);

      const brow =
        Math.exp(-Math.pow((hy - 0.17) / 0.075, 2)) *
        Math.exp(-Math.pow(hx / 0.34, 2)) *
        0.048;

      const eyeL = Math.exp(
        -(Math.pow((hx + 0.165) / 0.085, 2) + Math.pow((hy - 0.075) / 0.068, 2)),
      );
      const eyeR = Math.exp(
        -(Math.pow((hx - 0.165) / 0.085, 2) + Math.pow((hy - 0.075) / 0.068, 2)),
      );
      const sockets = (eyeL + eyeR) * 0.056;

      const noseBridge =
        Math.exp(-Math.pow(hx / 0.058, 2)) *
        Math.exp(-Math.pow((hy + 0.015) / 0.16, 2)) *
        0.072;
      const noseTip =
        Math.exp(-Math.pow(hx / 0.055, 2)) *
        Math.exp(-Math.pow((hy + 0.125) / 0.055, 2)) *
        0.064;
      const underNoseShadow =
        Math.exp(-Math.pow(hx / 0.075, 2)) *
        Math.exp(-Math.pow((hy + 0.185) / 0.035, 2));

      const cheekL = Math.exp(
        -(Math.pow((hx + 0.24) / 0.115, 2) + Math.pow((hy + 0.05) / 0.11, 2)),
      );
      const cheekR = Math.exp(
        -(Math.pow((hx - 0.24) / 0.115, 2) + Math.pow((hy + 0.05) / 0.11, 2)),
      );
      const cheeks = (cheekL + cheekR) * 0.052;

      const hollowL = Math.exp(
        -(Math.pow((hx + 0.21) / 0.1, 2) + Math.pow((hy + 0.24) / 0.1, 2)),
      );
      const hollowR = Math.exp(
        -(Math.pow((hx - 0.21) / 0.1, 2) + Math.pow((hy + 0.24) / 0.1, 2)),
      );
      const hollows = (hollowL + hollowR) * 0.028;

      const upperLip =
        Math.exp(-Math.pow(hx / 0.125, 2)) *
        Math.exp(-Math.pow((hy + 0.255) / 0.034, 2)) *
        0.034;
      const lowerLip =
        Math.exp(-Math.pow(hx / 0.11, 2)) *
        Math.exp(-Math.pow((hy + 0.315) / 0.036, 2)) *
        0.032;
      const lipPart =
        Math.exp(-Math.pow(hx / 0.12, 2)) *
        Math.exp(-Math.pow((hy + 0.285) / 0.016, 2));
      const chin =
        Math.exp(-Math.pow(hx / 0.135, 2)) *
        Math.exp(-Math.pow((hy + 0.45) / 0.095, 2)) *
        0.058;

      hz +=
        (brow - sockets + noseBridge + noseTip + cheeks - hollows + upperLip + lowerLip + chin) *
        frontMask;

      ao -=
        (sockets * 3.4 + underNoseShadow * 0.22 + lipPart * 0.16 + hollows * 1.4) *
        frontMask;
      ao += (brow * 2.2 + cheeks * 1.8 + noseTip * 1.8) * frontMask;
    }

    const earMask =
      Math.exp(-Math.pow((hz + 0.05) / 0.1, 2)) *
      Math.exp(-Math.pow((hy + 0.03) / 0.13, 2)) *
      THREE.MathUtils.smoothstep(Math.abs(hx), 0.36, 0.48);
    hx += Math.sign(hx) * earMask * 0.042;

    if (hy > 0.22) {
      const crownWave =
        Math.sin(u * 4.0 + hy * 6.0) * 0.014 + Math.cos(u * 7.0) * 0.008;
      const crownScale =
        1.0 + THREE.MathUtils.smoothstep(hy, 0.22, 0.56) * 0.045 + crownWave;
      hx *= crownScale;
      hz *= crownScale;
    }

    return { hx, hy, hz, ao: THREE.MathUtils.clamp(ao, 0.22, 0.98) };
  };

  for (let i = 0; i < count; i++) {
    const px = i % textureSize;
    const py = Math.floor(i / textureSize);
    uvCoords[i * 2] = (px + 0.5) / textureSize;
    uvCoords[i * 2 + 1] = (py + 0.5) / textureSize;

    const regionRoll = rand();
    let x = 0;
    let y = 0;
    let z = 0;
    let nx = 0;
    let ny = 0;
    let nz = 1;
    let edgePorosity = 0;
    let strayWeight = 0;
    let aoShade = 0.65;

    if (regionRoll < 0.32) {
      const u = rand() * Math.PI * 2;
      const cosPhi = 2 * rand() - 1;
      const phi = Math.acos(THREE.MathUtils.clamp(cosPhi, -1, 1));
      const shell = 0.84 + Math.pow(rand(), 0.36) * 0.18;

      const p0 = evalHeadSurface(u, phi);
      const eps = 0.035;
      const pu = evalHeadSurface(u + eps, phi);
      const pv = evalHeadSurface(u, Math.min(Math.PI - 0.01, phi + eps));

      const tux = pu.hx - p0.hx;
      const tuy = pu.hy - p0.hy;
      const tuz = pu.hz - p0.hz;
      const tvx = pv.hx - p0.hx;
      const tvy = pv.hy - p0.hy;
      const tvz = pv.hz - p0.hz;

      let lnx = tuy * tvz - tuz * tvy;
      let lny = tuz * tvx - tux * tvz;
      let lnz = tux * tvy - tuy * tvx;
      if (lnx * p0.hx + lny * p0.hy + lnz * p0.hz < 0) {
        lnx = -lnx;
        lny = -lny;
        lnz = -lnz;
      }
      const nLen = Math.hypot(lnx, lny, lnz) || 1;
      lnx /= nLen;
      lny /= nLen;
      lnz /= nLen;

      const py1 = p0.hy * cosPitch - p0.hz * sinPitch;
      const pz1 = p0.hy * sinPitch + p0.hz * cosPitch;
      const rx = p0.hx * cosYaw - pz1 * sinYaw;
      const rz = p0.hx * sinYaw + pz1 * cosYaw;

      const ny1 = lny * cosPitch - lnz * sinPitch;
      const nz1 = lny * sinPitch + lnz * cosPitch;
      nx = lnx * cosYaw - nz1 * sinYaw;
      ny = ny1;
      nz = lnx * sinYaw + nz1 * cosYaw;

      x = rx * shell - 0.08;
      y = py1 * shell + 1.06;
      z = rz * shell + 0.1;

      edgePorosity = THREE.MathUtils.clamp((shell - 0.94) / 0.1, 0, 1);
      aoShade = p0.ao;
    } else if (regionRoll < 0.40) {
      const angle = rand() * Math.PI * 2;
      const h = rand();
      const shell = 0.8 + Math.pow(rand(), 0.4) * 0.22;

      const baseRx = THREE.MathUtils.lerp(0.31, 0.225, h);
      const baseRz = THREE.MathUtils.lerp(0.28, 0.23, h);

      const scmL = Math.exp(
        -Math.pow((angle - (Math.PI * 0.5 - 0.65 * (0.3 + h * 0.7))) / 0.26, 2),
      );
      const scmR = Math.exp(
        -Math.pow((angle - (Math.PI * 0.5 + 0.65 * (0.3 + h * 0.7))) / 0.26, 2),
      );
      const tendon = (scmL + scmR) * 0.026 * (1 - Math.abs(h - 0.45));
      const throatNotch =
        Math.exp(-Math.pow((angle - Math.PI * 0.5) / 0.22, 2)) *
        Math.exp(-Math.pow(h / 0.28, 2)) *
        0.04;

      const lx = Math.cos(angle) * (baseRx + tendon) * shell;
      const lz = Math.sin(angle) * (baseRz + tendon - throatNotch) * shell;
      const ly = 0.24 + h * 0.36;

      x = lx * cosTY - lz * sinTY - 0.02 + (1 - h) * 0.03;
      y = ly;
      z = lx * sinTY + lz * cosTY;

      nx = Math.cos(angle + torsoYaw);
      ny = 0.08;
      nz = Math.sin(angle + torsoYaw);
      const nLen = Math.hypot(nx, ny, nz) || 1;
      nx /= nLen;
      ny /= nLen;
      nz /= nLen;

      const underChinAO = THREE.MathUtils.smoothstep(h, 0.62, 1.0) * 0.34;
      aoShade = THREE.MathUtils.clamp(
        0.56 - underChinAO - throatNotch * 3.5 + tendon * 4.0,
        0.2,
        0.82,
      );
      edgePorosity = THREE.MathUtils.clamp((shell - 0.94) / 0.1, 0, 1);
    } else if (regionRoll < 0.51) {
      const angle = rand() * Math.PI * 2;
      const tubeAngle = rand() * Math.PI * 2;
      const shell = 0.82 + Math.pow(rand(), 0.4) * 0.2;

      const majorRx = 0.46 + Math.sin(angle) * 0.06;
      const majorRz = 0.39 + Math.cos(angle * 2) * 0.03;
      const minorR = (0.115 + Math.sin(angle * 2 + 0.8) * 0.028) * shell;

      const dropFront = Math.max(0, Math.sin(angle)) * 0.14;
      const ringX = (majorRx + Math.cos(tubeAngle) * minorR) * Math.cos(angle);
      const ringZ = (majorRz + Math.cos(tubeAngle) * minorR) * Math.sin(angle);
      const ringY = 0.28 - dropFront + Math.sin(tubeAngle) * minorR * 0.92;

      x = ringX * cosTY - ringZ * sinTY + 0.02;
      y = ringY;
      z = ringX * sinTY + ringZ * cosTY + 0.03;

      const lnx = Math.cos(tubeAngle) * Math.cos(angle);
      const lny = Math.sin(tubeAngle);
      const lnz = Math.cos(tubeAngle) * Math.sin(angle);
      nx = lnx * cosTY - lnz * sinTY;
      ny = lny;
      nz = lnx * sinTY + lnz * cosTY;

      aoShade = THREE.MathUtils.clamp(0.62 + Math.sin(tubeAngle) * 0.24, 0.28, 0.94);
      edgePorosity = THREE.MathUtils.clamp((shell - 0.93) / 0.1, 0, 1);
    } else if (regionRoll < 0.90) {
      const v = Math.pow(rand(), 0.86);
      const angle = rand() * Math.PI * 2;
      const shell = 0.78 + Math.pow(rand(), 0.35) * 0.24;

      const shoulderArch = Math.sin(Math.min(1, v * 1.45) * Math.PI * 0.56);
      const baseW = (0.4 + shoulderArch * 0.88 + v * 0.28) * shell;
      const baseD = (0.31 + shoulderArch * 0.46 + v * 0.12) * shell;

      const diagPhase = angle * 1.85 + v * 6.4;
      const primaryFold = Math.sin(diagPhase) * 0.072;
      const secondaryPleat = Math.cos(angle * 4.0 - v * 5.2) * 0.032;
      const fineRipple = Math.sin(angle * 7.0 + v * 9.5) * 0.014;
      const totalFold = primaryFold + secondaryPleat + fineRipple;

      const shoulderCap =
        Math.exp(-Math.pow((v - 0.16) / 0.14, 2)) *
        Math.pow(Math.abs(Math.cos(angle)), 2.2) *
        0.095;

      const lx = Math.cos(angle) * (baseW + totalFold + shoulderCap);
      const lz = Math.sin(angle) * (baseD + totalFold * 0.78 + shoulderCap * 0.5);
      const ly = 0.26 - v * 2.55;

      x = lx * cosTY - lz * sinTY + v * 0.15;
      y = ly;
      z = lx * sinTY + lz * cosTY - v * 0.04;

      const dFoldDAngle =
        Math.cos(diagPhase) * 1.85 * 0.072 -
        Math.sin(angle * 4.0 - v * 5.2) * 4.0 * 0.032;
      const dFoldDV =
        Math.cos(diagPhase) * 6.4 * 0.072 +
        Math.sin(angle * 4.0 - v * 5.2) * 5.2 * 0.032;

      let lnx = Math.cos(angle) - Math.sin(angle) * dFoldDAngle * 2.2;
      let lny = 0.24 + dFoldDV * 1.35;
      let lnz = Math.sin(angle) + Math.cos(angle) * dFoldDAngle * 2.2;
      const nLen = Math.hypot(lnx, lny, lnz) || 1;
      lnx /= nLen;
      lny /= nLen;
      lnz /= nLen;

      nx = lnx * cosTY - lnz * sinTY;
      ny = lny;
      nz = lnx * sinTY + lnz * cosTY;

      const lowerFade = THREE.MathUtils.smoothstep(v, 0.72, 1.0);
      const foldAO = THREE.MathUtils.clamp(0.64 + totalFold * 3.1, 0.24, 0.95);
      aoShade = THREE.MathUtils.lerp(foldAO, 0.32, lowerFade);

      edgePorosity = THREE.MathUtils.clamp(
        Math.max((shell - 0.92) / 0.12, lowerFade * 0.9),
        0,
        1,
      );
    } else {
      const v = rand();
      const angle = rand() * Math.PI * 2;
      if (v < 0.36) {
        const r = 0.56 + Math.pow(rand(), 1.45) * 0.44;
        const elev = (rand() - 0.5) * 1.4;
        x = Math.cos(angle) * r - 0.06;
        y = 1.04 + elev * 0.62;
        z = Math.sin(angle) * r * 0.62;
      } else {
        const tY = rand();
        const spread = 0.72 + tY * 0.88 + Math.pow(rand(), 1.35) * 0.58;
        x = Math.cos(angle) * spread + tY * 0.16;
        y = 0.26 - tY * 2.45;
        z = Math.sin(angle) * spread * 0.55;
      }

      const nLen = Math.hypot(x, 0.22, z) || 1;
      nx = x / nLen;
      ny = 0.22 / nLen;
      nz = z / nLen;

      edgePorosity = 0.8 + rand() * 0.2;
      strayWeight = 0.55 + rand() * 0.45;
      aoShade = 0.46;
    }

    const jitter = (0.008 + edgePorosity * 0.042) * (0.5 + rand());
    x += (rand() - 0.5) * jitter;
    y += (rand() - 0.5) * jitter;
    z += (rand() - 0.5) * jitter;

    const i4 = i * 4;
    homePositions[i4] = x;
    homePositions[i4 + 1] = y;
    homePositions[i4 + 2] = z;
    homePositions[i4 + 3] = edgePorosity;

    normalMeta[i4] = nx;
    normalMeta[i4 + 1] = ny;
    normalMeta[i4 + 2] = nz;
    normalMeta[i4 + 3] = aoShade;

    const grainSize =
      strayWeight > 0.2
        ? 0.5 + rand() * 0.78
        : 0.66 + Math.pow(rand(), 1.55) * 0.98;
    grainMeta[i4] = grainSize;
    grainMeta[i4 + 1] = rand();
    grainMeta[i4 + 2] = rand() * Math.PI * 2;
    grainMeta[i4 + 3] = strayWeight;

    const i3 = i * 3;
    directPositions[i3] = x;
    directPositions[i3 + 1] = y;
    directPositions[i3 + 2] = z;
  }

  return {
    size: textureSize,
    count,
    homePositions,
    normalMeta,
    grainMeta,
    uvCoords,
    directPositions,
  };
}

/**
 * Samples a dense 3D billowing cumulus cloud + crisp centered 3D particle wordmark
 * (`AWS`, `BACKEND`, or `WEB DESIGN`) into an RGBA Float32Array morph target:
 * - Particles 0..textCount: form the razor-legible glowing 3D showcase wordmark (w = 0.92..1.0)
 * - Remaining particles: form the lush, multi-lobe dense volumetric cumulus cloud cradling
 *   and framing the wordmark in 3D space (w = 0.08..0.44)
 */
function sampleDenseCloudWithLabel(
  count: number,
  lines: string[],
  seed: number,
  worldTextWidth: number,
): Float32Array {
  const out = new Float32Array(count * 4);
  const rand = createRng(seed);

  // 1. Rasterize clean bold uppercase wordmark onto an offscreen canvas
  const cw = 640;
  const ch = 260;
  const textCoords: Array<[number, number]> = [];

  if (typeof document !== "undefined") {
    const canvas = document.createElement("canvas");
    canvas.width = cw;
    canvas.height = ch;
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    if (ctx) {
      ctx.clearRect(0, 0, cw, ch);
      ctx.fillStyle = "#FFFFFF";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";

      const isMultiLine = lines.length > 1;
      const fontSize = isMultiLine ? 96 : lines[0].length <= 4 ? 156 : 112;
      ctx.font = `700 ${fontSize}px "Space Grotesk", "Plus Jakarta Sans", system-ui, sans-serif`;

      if (isMultiLine) {
        ctx.fillText(lines[0], cw * 0.5, ch * 0.32);
        ctx.fillText(lines[1], cw * 0.5, ch * 0.70);
      } else {
        ctx.fillText(lines[0], cw * 0.5, ch * 0.51);
      }

      const img = ctx.getImageData(0, 0, cw, ch).data;
      for (let y = 0; y < ch; y += 2) {
        for (let x = 0; x < cw; x += 2) {
          if (img[(y * cw + x) * 4 + 3] > 110) {
            textCoords.push([x, y]);
          }
        }
      }
    }
  }

  // Deterministic Fisher-Yates shuffle of text pixels so particle distribution is velvety even
  for (let i = textCoords.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    const tmp = textCoords[i];
    textCoords[i] = textCoords[j];
    textCoords[j] = tmp;
  }

  // Sculpted 3D multi-lobe cumulus cloud domes surrounding & backing the showcase typography
  const cloudLobes: Array<{
    cx: number;
    cy: number;
    cz: number;
    rx: number;
    ry: number;
    rz: number;
    weight: number;
  }> = [
    // Large central cumulus dome
    { cx: 0.0, cy: 0.14, cz: -0.34, rx: 1.32, ry: 0.88, rz: 0.68, weight: 0.25 },
    // Upper crown billow
    { cx: -0.18, cy: 0.74, cz: -0.28, rx: 0.92, ry: 0.64, rz: 0.54, weight: 0.16 },
    // Upper-right sunlit cumulus crown
    { cx: 0.58, cy: 0.62, cz: -0.22, rx: 0.86, ry: 0.62, rz: 0.52, weight: 0.15 },
    // Left billowing shoulder flank
    { cx: -1.06, cy: 0.06, cz: -0.26, rx: 0.82, ry: 0.64, rz: 0.54, weight: 0.14 },
    // Right billowing shoulder flank
    { cx: 1.08, cy: 0.04, cz: -0.24, rx: 0.82, ry: 0.62, rz: 0.52, weight: 0.14 },
    // Soft broad flat cumulus base shelf
    { cx: 0.02, cy: -0.52, cz: -0.30, rx: 1.52, ry: 0.48, rz: 0.58, weight: 0.11 },
    // Delicate outer atmospheric halo mist
    { cx: 0.0, cy: 0.12, cz: -0.45, rx: 1.88, ry: 1.18, rz: 0.78, weight: 0.05 },
  ];

  // Assign ~42% of particles to razor-crisp 3D showcase typography, ~58% to the dense 3D cumulus cloud
  const textBudget = textCoords.length > 0 ? Math.floor(count * 0.42) : 0;
  const worldTextHeight = worldTextWidth * (ch / cw);

  for (let i = 0; i < count; i++) {
    const i4 = i * 4;

    if (i < textBudget) {
      // === CRISP 3D SHOWCASE TYPOGRAPHY INSIDE THE CLOUD ===
      const [px, py] = textCoords[i % textCoords.length];
      const nx = (px + (rand() - 0.5) * 1.4) / cw - 0.5;
      const ny = 0.5 - (py + (rand() - 0.5) * 1.4) / ch;

      // Slight graceful 3D depth thickness so text looks carved out of glowing condensed mist
      out[i4] = nx * worldTextWidth;
      out[i4 + 1] = ny * worldTextHeight + 0.12;
      out[i4 + 2] = 0.48 + (rand() - 0.5) * 0.12;
      // Role > 0.82 flags this particle as crisp luminous showcase typography
      out[i4 + 3] = 0.9 + rand() * 0.1;
    } else {
      // === DENSE MULTI-LOBE VOLUMETRIC 3D CUMULUS CLOUD ===
      let r = rand();
      let lobe = cloudLobes[0];
      for (const candidate of cloudLobes) {
        if (r <= candidate.weight) {
          lobe = candidate;
          break;
        }
        r -= candidate.weight;
      }

      const u = rand() * Math.PI * 2;
      const cosPhi = 2 * rand() - 1;
      const sinPhi = Math.sqrt(Math.max(0, 1 - cosPhi * cosPhi));
      // Dense volumetric interior + billowy outer dome shell
      const rad = Math.pow(rand(), 0.46);

      const lx = sinPhi * Math.cos(u) * lobe.rx * rad;
      const ly = cosPhi * lobe.ry * rad;
      const lz = sinPhi * Math.sin(u) * lobe.rz * rad;

      out[i4] = lobe.cx + lx;
      out[i4 + 1] = lobe.cy + ly;
      out[i4 + 2] = lobe.cz + lz;
      // Role 0.08..0.44 flags volumetric cloud density & subtle upper-right cloud lighting
      const upperLit = THREE.MathUtils.clamp(
        0.16 + ((out[i4] + 1.8) / 3.6) * 0.14 + ((out[i4 + 1] + 1.0) / 2.2) * 0.14,
        0.08,
        0.45,
      );
      out[i4 + 3] = upperLit;
    }
  }

  return out;
}

/**
 * Generates all 3 dense-cloud + particle-text showcase targets (`AWS`, `BACKEND`, `WEB DESIGN`).
 */
export function buildCloudShowcaseMorphTargets(
  textureSize: number = 256,
): CloudShowcaseMorphSet {
  const count = textureSize * textureSize;
  return {
    aws: sampleDenseCloudWithLabel(count, ["AWS"], 30101, 2.25),
    backend: sampleDenseCloudWithLabel(count, ["BACKEND"], 40202, 2.45),
    webDesign: sampleDenseCloudWithLabel(count, ["WEB", "DESIGN"], 50303, 2.3),
  };
}
