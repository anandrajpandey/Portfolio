"use client";

import { useEffect, useRef } from "react";

interface ParticlePusherProps {
  /** +1 pushing left->right, -1 pushing right->left */
  direction: 1 | -1;
  /** Visible while actively cycling; dissolves cleanly when paused */
  active: boolean;
}

interface Grain {
  part: "head" | "torso" | "armL" | "armR" | "legL" | "legR" | "dust";
  t: number;
  radial: number;
  angle: number;
  size: number;
  seed: number;
  scatterX: number;
  scatterY: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
}

/**
 * Compact matte-mineral particle character mounted directly on the Stack
 * progress rail, continuously leaning and striding to push the moving block
 * left-to-right and right-to-left. Dissolves into drifting particles when
 * cycling stops and re-materializes smoothly when cycling resumes.
 */
export function ParticlePusher({ direction, active }: ParticlePusherProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const activeRef = useRef(active);
  activeRef.current = active;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const W = 68;
    const H = 56;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = W * dpr;
    canvas.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    const grains: Grain[] = [];
    const addSegment = (part: Grain["part"], count: number, maxRad: number) => {
      for (let i = 0; i < count; i++) {
        const sa = Math.random() * Math.PI * 2;
        const sr = 18 + Math.random() * 26;
        grains.push({
          part,
          t: Math.random(),
          radial: Math.pow(Math.random(), 0.55) * maxRad,
          angle: Math.random() * Math.PI * 2,
          size:
            part === "dust"
              ? 0.9 + Math.random() * 1.0
              : 1.0 + Math.random() * 1.05,
          seed: Math.random() * Math.PI * 2,
          scatterX: Math.cos(sa) * sr,
          scatterY: Math.sin(sa) * sr - 10,
          x: W * 0.5 + Math.cos(sa) * sr,
          y: H * 0.5 + Math.sin(sa) * sr,
          vx: 0,
          vy: 0,
        });
      }
    };

    addSegment("head", 85, 5.4);
    addSegment("torso", 130, 4.6);
    addSegment("armL", 50, 2.0);
    addSegment("armR", 50, 2.0);
    addSegment("legL", 55, 2.2);
    addSegment("legR", 55, 2.2);
    addSegment("dust", 45, 1.0);

    let rafId = 0;
    let last = performance.now();
    let elapsed = 0;
    let presence = activeRef.current ? 1 : 0; // 0 = dissolved/gone, 1 = materialized pushing

    const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

    const render = (now: number) => {
      rafId = window.requestAnimationFrame(render);
      const dt = Math.min(0.033, Math.max(0.005, (now - last) / 1000));
      last = now;

      const targetPresence = activeRef.current && !prefersReduced ? 1 : 0;
      presence += (targetPresence - presence) * Math.min(1, dt * 6.5);

      ctx.clearRect(0, 0, W, H);
      if (presence < 0.015) return;

      elapsed += dt * 2.4;

      // Continuous energetic pushing stride (facing right; parent flips scaleX(-1) when moving left)
      const stride = Math.sin(elapsed * 4.4);
      const bob = Math.abs(stride) * 1.9;

      const hipX = 28;
      const hipY = 36 - bob * 0.5;
      const shoulderX = hipX + 13.5; // leaning strongly into the block
      const shoulderY = 20 - bob * 0.55;
      const headX = shoulderX + 4.5;
      const headY = shoulderY - 8.2;

      // Hands braced squarely at right edge x = 62 (right against the moving block!)
      const handRX = 62;
      const handRY = 24 - bob * 0.3;
      const handLX = 60;
      const handLY = 28 - bob * 0.3;

      const footBaseY = 52;
      const footLX = hipX - 4 + stride * 11;
      const footLY = footBaseY - Math.max(0, -stride) * 3.8;
      const footRX = hipX + 3 - stride * 11;
      const footRY = footBaseY - Math.max(0, stride) * 3.8;

      // Warm contact glow where hands push the block
      const g = ctx.createRadialGradient(62, 26, 1, 62, 26, 13);
      g.addColorStop(0, `rgba(255, 77, 0, ${(0.42 * presence).toFixed(3)})`);
      g.addColorStop(1, "rgba(255, 77, 0, 0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(62, 26, 13, 0, Math.PI * 2);
      ctx.fill();

      const disperse = 1 - presence;

      for (let i = 0; i < grains.length; i++) {
        const p = grains[i];

        if (p.part === "dust") {
          const phase = (elapsed * 0.65 + p.t) % 1;
          const isHandSpark = i % 3 === 0;
          const dx = isHandSpark
            ? 61 - phase * (13 + p.seed * 2.4)
            : hipX - 8 - phase * (22 + p.seed * 2.8);
          const dy = isHandSpark
            ? 26 + Math.sin(p.seed + phase * 6) * 6 - phase * 5
            : footBaseY - 2 - phase * (8 + Math.sin(p.seed) * 4);

          const dustAlpha = (1 - phase) * 0.68 * presence;
          ctx.fillStyle = isHandSpark
            ? `rgba(255, 96, 26, ${dustAlpha.toFixed(3)})`
            : `rgba(210, 175, 148, ${dustAlpha.toFixed(3)})`;
          const sz = p.size * (1 - phase * 0.45);
          ctx.fillRect(dx, dy, sz, sz);
          continue;
        }

        let tx = hipX;
        let ty = hipY;
        let heat = 0.22;

        if (p.part === "head") {
          tx = headX + Math.cos(p.angle) * p.radial * 0.88;
          ty = headY + Math.sin(p.angle) * p.radial;
        } else if (p.part === "torso") {
          tx = lerp(hipX, shoulderX, p.t) + Math.cos(p.angle) * p.radial * 0.82;
          ty = lerp(hipY, shoulderY, p.t) + Math.sin(p.angle) * p.radial * 0.55;
          heat = 0.34;
        } else if (p.part === "armL") {
          tx = lerp(shoulderX, handLX, p.t) + Math.cos(p.angle) * p.radial;
          ty = lerp(shoulderY + 2, handLY, p.t) + Math.sin(p.angle) * p.radial;
          heat = 0.35 + p.t * 0.65;
        } else if (p.part === "armR") {
          tx = lerp(shoulderX + 2, handRX, p.t) + Math.cos(p.angle) * p.radial;
          ty = lerp(shoulderY, handRY, p.t) + Math.sin(p.angle) * p.radial;
          heat = 0.35 + p.t * 0.65;
        } else if (p.part === "legL") {
          const kneeX = lerp(hipX, footLX, 0.5) + 3;
          const kneeY = lerp(hipY, footLY, 0.5) - 1;
          tx =
            p.t < 0.5
              ? lerp(hipX, kneeX, p.t * 2)
              : lerp(kneeX, footLX, (p.t - 0.5) * 2);
          ty =
            p.t < 0.5
              ? lerp(hipY, kneeY, p.t * 2)
              : lerp(kneeY, footLY, (p.t - 0.5) * 2);
          tx += Math.cos(p.angle) * p.radial * 0.8;
          ty += Math.sin(p.angle) * p.radial * 0.6;
        } else {
          const kneeX = lerp(hipX, footRX, 0.5) + 3;
          const kneeY = lerp(hipY, footRY, 0.5) - 1;
          tx =
            p.t < 0.5
              ? lerp(hipX, kneeX, p.t * 2)
              : lerp(kneeX, footRX, (p.t - 0.5) * 2);
          ty =
            p.t < 0.5
              ? lerp(hipY, kneeY, p.t * 2)
              : lerp(kneeY, footRY, (p.t - 0.5) * 2);
          tx += Math.cos(p.angle) * p.radial * 0.8;
          ty += Math.sin(p.angle) * p.radial * 0.6;
        }

        // Disperse particles smoothly outward as character disappears & gather cleanly on reappear
        tx += p.scatterX * disperse + Math.sin(elapsed * 2.4 + p.seed) * 0.7;
        ty += p.scatterY * disperse + Math.cos(elapsed * 2.1 + p.seed * 1.3) * 0.7;

        p.vx += (tx - p.x) * 24 * dt;
        p.vy += (ty - p.y) * 24 * dt;
        p.vx *= 0.7;
        p.vy *= 0.7;
        p.x += p.vx;
        p.y += p.vy;

        const warmMix = Math.min(1, heat + disperse * 0.7);
        const r = Math.round(lerp(240, 255, warmMix));
        const gCol = Math.round(lerp(238, 92, warmMix));
        const b = Math.round(lerp(230, 20, warmMix));
        const alpha = (0.72 + warmMix * 0.22) * presence;

        ctx.fillStyle = `rgba(${r},${gCol},${b},${Math.min(1, alpha).toFixed(3)})`;
        ctx.fillRect(p.x - p.size * 0.5, p.y - p.size * 0.5, p.size, p.size);
      }
    };

    rafId = window.requestAnimationFrame(render);
    return () => window.cancelAnimationFrame(rafId);
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      style={{
        transform: direction === -1 ? "scaleX(-1)" : "scaleX(1)",
        transition: "transform 0.25s cubic-bezier(0.16, 1, 0.3, 1)",
      }}
      className="block h-[56px] w-[68px] flex-shrink-0 select-none"
    />
  );
}
