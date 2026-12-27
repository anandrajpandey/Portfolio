import * as THREE from "three";

/**
 * Generates a truly seamless, tileable 256x256 RGBA cloud noise DataTexture
 * with hardware bilinear filtering — zero seams, zero TV-static shimmer, and
 * cinema-grade cumulus billow shapes:
 * - R: Smooth periodic 4-octave gradient Perlin FBM (soft misty body)
 * - G: Periodic inverted Worley billow FBM (puffy cumulus cloud domes)
 * - B: Fine high-frequency wispy detail FBM
 * - A: Combined sculpted cloud density field
 */
export function createSeamlessCloudTexture(size = 256): THREE.DataTexture {
  const data = new Uint8Array(size * size * 4);

  // Fast deterministic hash for periodic integer lattice
  const hash2 = (ix: number, iy: number, period: number, seed: number): number => {
    const x = ((ix % period) + period) % period;
    const y = ((iy % period) + period) % period;
    let n = (x * 374761393 + y * 668265263 + seed * 1442695041) | 0;
    n = (n ^ (n >>> 13)) * 1274126177;
    return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
  };

  const smoothstep = (t: number) => t * t * t * (t * (t * 6 - 15) + 10);

  // Seamless periodic 2D gradient Perlin noise
  const periodicPerlin = (u: number, v: number, freq: number, seed: number): number => {
    const x = u * freq;
    const y = v * freq;
    const x0 = Math.floor(x);
    const y0 = Math.floor(y);
    const fx = x - x0;
    const fy = y - y0;
    const sx = smoothstep(fx);
    const sy = smoothstep(fy);

    const gradDot = (ix: number, iy: number, dx: number, dy: number) => {
      const a = hash2(ix, iy, freq, seed) * Math.PI * 2;
      return Math.cos(a) * dx + Math.sin(a) * dy;
    };

    const n00 = gradDot(x0, y0, fx, fy);
    const n10 = gradDot(x0 + 1, y0, fx - 1, fy);
    const n01 = gradDot(x0, y0 + 1, fx, fy - 1);
    const n11 = gradDot(x0 + 1, y0 + 1, fx - 1, fy - 1);

    const nx0 = n00 + (n10 - n00) * sx;
    const nx1 = n01 + (n11 - n01) * sx;
    return (nx0 + (nx1 - nx0) * sy) * 0.5 + 0.5;
  };

  // Seamless periodic inverted Worley cellular noise (creates authentic volumetric cumulus domes)
  const periodicWorley = (u: number, v: number, cells: number, seed: number): number => {
    const x = u * cells;
    const y = v * cells;
    const cx = Math.floor(x);
    const cy = Math.floor(y);
    let minDist = 1.6;

    for (let oy = -1; oy <= 1; oy++) {
      for (let ox = -1; ox <= 1; ox++) {
        const nx = cx + ox;
        const ny = cy + oy;
        const px = nx + hash2(nx, ny, cells, seed);
        const py = ny + hash2(nx, ny, cells, seed + 97);
        const d = Math.hypot(px - x, py - y);
        if (d < minDist) minDist = d;
      }
    }
    return Math.max(0, Math.min(1, 1.0 - minDist * 0.92));
  };

  for (let y = 0; y < size; y++) {
    const v = y / size;
    for (let x = 0; x < size; x++) {
      const u = x / size;

      // Multi-octave Perlin (R)
      const p1 = periodicPerlin(u, v, 4, 11);
      const p2 = periodicPerlin(u, v, 8, 29);
      const p3 = periodicPerlin(u, v, 16, 53);
      const p4 = periodicPerlin(u, v, 32, 89);
      const perlinFbm = p1 * 0.5 + p2 * 0.27 + p3 * 0.15 + p4 * 0.08;

      // Multi-octave Worley cumulus billows (G)
      const w1 = periodicWorley(u, v, 4, 131);
      const w2 = periodicWorley(u, v, 8, 173);
      const w3 = periodicWorley(u, v, 16, 211);
      const worleyFbm = w1 * 0.56 + w2 * 0.29 + w3 * 0.15;

      // Fine wispy detail (B)
      const detail = p2 * 0.45 + p3 * 0.35 + p4 * 0.2;

      // Sculpted Perlin-Worley cumulus density (A)
      const combined = Math.max(
        0,
        Math.min(1, perlinFbm * 0.58 + worleyFbm * 0.42),
      );

      const idx = (y * size + x) * 4;
      data[idx] = Math.round(perlinFbm * 255);
      data[idx + 1] = Math.round(worleyFbm * 255);
      data[idx + 2] = Math.round(detail * 255);
      data[idx + 3] = Math.round(combined * 255);
    }
  }

  const texture = new THREE.DataTexture(data, size, size, THREE.RGBAFormat);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.minFilter = THREE.LinearFilter;
  texture.magFilter = THREE.LinearFilter;
  texture.generateMipmaps = false;
  texture.needsUpdate = true;

  return texture;
}
