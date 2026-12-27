"use client";

import { useEffect, useRef, useState } from "react";

export interface TitleToken {
  text: string;
  accent?: boolean;
  italic?: boolean;
}

export type TitleLine = TitleToken[];

interface ParticleTitleProps {
  id?: string;
  lines: TitleLine[];
  className?: string;
}

const PAD_X = 76;
const PAD_Y = 68;

/**
 * Assembles section <h2> titles from swirling matte mineral particles
 * (matching the Hero WebGL particle figure's warm amber -> bone-white physics)
 * the FIRST time the user scrolls onto that section, then crossfades seamlessly
 * into crisp, selectable, accessible native HTML typography with zero idle CPU cost.
 */
export function ParticleTitle({
  id,
  lines,
  className = "",
}: ParticleTitleProps) {
  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const headingRef = useRef<HTMLHeadingElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const wordRefs = useRef<Array<HTMLSpanElement | null>>([]);
  const hasTriggeredRef = useRef(false);

  const [canvasVisible, setCanvasVisible] = useState(false);

  // Split tokens into words so even wrapped mobile headings sample at exact pixel positions
  const structuredLines = lines.map((line) =>
    line.flatMap((token) =>
      token.text
        .split(/(\s+)/)
        .filter((part) => part.length > 0)
        .map((part) => ({
          text: part,
          isSpace: /^\s+$/.test(part),
          accent: Boolean(token.accent),
          italic: Boolean(token.italic),
        })),
    ),
  );

  useEffect(() => {
    const wrapper = wrapperRef.current;
    const heading = headingRef.current;
    if (!wrapper || !heading) return;

    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    if (prefersReduced) {
      heading.style.opacity = "1";
      return;
    }

    let rafId = 0;
    let cancelled = false;

    const revealFallback = () => {
      if (headingRef.current) headingRef.current.style.opacity = "1";
      setCanvasVisible(false);
    };

    const runParticleAssembly = async () => {
      if (hasTriggeredRef.current || cancelled) return;
      hasTriggeredRef.current = true;

      try {
        if (document.fonts?.ready) {
          await document.fonts.ready;
        }
      } catch {
        // Proceed with current fonts
      }

      if (cancelled || !wrapperRef.current || !canvasRef.current || !headingRef.current) {
        return;
      }

      const hostRect = wrapperRef.current.getBoundingClientRect();
      const boxW = Math.ceil(hostRect.width);
      const boxH = Math.ceil(hostRect.height);

      if (boxW < 8 || boxH < 8) {
        revealFallback();
        return;
      }

      const canvasW = boxW + PAD_X * 2;
      const canvasH = boxH + PAD_Y * 2;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);

      // 1. Sample exact pixel positions, tracking & colors of every laid-out word
      const offscreen = document.createElement("canvas");
      offscreen.width = boxW;
      offscreen.height = boxH;
      const offCtx = offscreen.getContext("2d", { willReadFrequently: true });
      if (!offCtx) {
        revealFallback();
        return;
      }

      offCtx.clearRect(0, 0, boxW, boxH);
      offCtx.textBaseline = "alphabetic";

      const wordEls = wordRefs.current.filter(
        (el): el is HTMLSpanElement => Boolean(el),
      );

      for (const el of wordEls) {
        const text = el.textContent ?? "";
        if (!text.trim()) continue;

        const rect = el.getBoundingClientRect();
        const cs = window.getComputedStyle(el);
        const fontSizePx = parseFloat(cs.fontSize) || 48;
        const relX = rect.left - hostRect.left;
        const relY = rect.top - hostRect.top;

        offCtx.font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
        if ("letterSpacing" in offCtx && cs.letterSpacing && cs.letterSpacing !== "normal") {
          (offCtx as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing =
            cs.letterSpacing;
        }
        offCtx.fillStyle = cs.color || "#F2F1EC";

        const metrics = offCtx.measureText(text);
        const ascent = metrics.actualBoundingBoxAscent || fontSizePx * 0.76;
        const descent = metrics.actualBoundingBoxDescent || fontSizePx * 0.2;
        const baselineY =
          relY + (rect.height - (ascent + descent)) * 0.5 + ascent;

        offCtx.fillText(text, relX, baselineY);
      }

      const img = offCtx.getImageData(0, 0, boxW, boxH).data;

      // Adaptive stride yielding ~2,800–5,500 crisp matte grains locked at 60 FPS
      const area = boxW * boxH;
      const step = area > 220000 ? 3 : 2;

      const sampledX: number[] = [];
      const sampledY: number[] = [];
      const sampledR: number[] = [];
      const sampledG: number[] = [];
      const sampledB: number[] = [];
      const sampledA: number[] = [];

      for (let y = 0; y < boxH; y += step) {
        for (let x = 0; x < boxW; x += step) {
          const idx = (y * boxW + x) * 4;
          const alpha = img[idx + 3];
          if (alpha > 80) {
            sampledX.push(x + PAD_X);
            sampledY.push(y + PAD_Y);
            sampledR.push(img[idx]);
            sampledG.push(img[idx + 1]);
            sampledB.push(img[idx + 2]);
            sampledA.push(alpha / 255);
          }
        }
      }

      const count = sampledX.length;
      if (count < 24) {
        revealFallback();
        return;
      }

      // 2. Typed-array particle buffers with upper-right atmospheric swirl dispersion
      const tx = new Float32Array(count);
      const ty = new Float32Array(count);
      const sx = new Float32Array(count);
      const sy = new Float32Array(count);
      const rArr = new Uint8Array(count);
      const gArr = new Uint8Array(count);
      const bArr = new Uint8Array(count);
      const aArr = new Float32Array(count);
      const sizeArr = new Float32Array(count);
      const delayArr = new Float32Array(count);
      const swirlArr = new Float32Array(count);

      for (let i = 0; i < count; i++) {
        const targetX = sampledX[i];
        const targetY = sampledY[i];
        tx[i] = targetX;
        ty[i] = targetY;
        rArr[i] = sampledR[i];
        gArr[i] = sampledG[i];
        bArr[i] = sampledB[i];
        aArr[i] = sampledA[i];

        const angle = Math.random() * Math.PI * 2;
        const dist = 28 + Math.pow(Math.random(), 0.7) * 90;
        // Slight upper-right drift origin echoing the hero cloud light direction
        sx[i] = targetX + Math.cos(angle) * dist + (Math.random() * 26 + 10);
        sy[i] = targetY + Math.sin(angle) * dist - (Math.random() * 24 + 6);

        // Staggered left-to-right assembly wave mixed with organic grain jitter
        const normX = (targetX - PAD_X) / Math.max(boxW, 1);
        delayArr[i] = normX * 0.25 + Math.random() * 0.17;
        sizeArr[i] = step * (0.52 + Math.random() * 0.56);
        swirlArr[i] = (Math.random() - 0.5) * 38;
      }

      // 3. Configure display canvas
      const canvas = canvasRef.current;
      canvas.width = Math.floor(canvasW * dpr);
      canvas.height = Math.floor(canvasH * dpr);
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        revealFallback();
        return;
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      setCanvasVisible(true);

      // 4. Zero-rerender 60 FPS spring-converging assembly loop (~1.35s)
      const startTime = performance.now();
      const totalDuration = 1350;

      const renderFrame = (now: number) => {
        if (cancelled) return;
        const elapsed = now - startTime;
        const globalT = Math.min(1, elapsed / totalDuration);

        ctx.clearRect(0, 0, canvasW, canvasH);

        // Smoothly crossfade real crisp HTML typography in as particles lock into glyphs
        if (globalT > 0.62 && headingRef.current) {
          const textAlpha = Math.min(1, (globalT - 0.62) / 0.28);
          headingRef.current.style.opacity = textAlpha.toFixed(3);
        }

        const canvasAlpha =
          globalT < 0.78 ? 1 : Math.max(0, 1 - (globalT - 0.78) / 0.22);

        if (canvasAlpha > 0.005) {
          for (let i = 0; i < count; i++) {
            const localT = Math.max(
              0,
              Math.min(1, (globalT - delayArr[i]) / (0.76 - delayArr[i] * 0.5)),
            );

            if (localT <= 0) continue;

            // Silky easeOutExpo convergence
            const eased = localT === 1 ? 1 : 1 - Math.pow(2, -9 * localT);
            const inv = 1 - eased;

            const arc = Math.sin(localT * Math.PI) * swirlArr[i] * inv;
            const px = sx[i] + (tx[i] - sx[i]) * eased + arc * 0.36;
            const py = sy[i] + (ty[i] - sy[i]) * eased - Math.abs(arc) * 0.22;

            // Hero-matched warm signal-orange/amber -> resting matte bone-white/accent cooling
            const heat = Math.pow(inv, 0.85);
            const cr = Math.round(rArr[i] + (255 - rArr[i]) * heat);
            const cg = Math.round(gArr[i] + (96 - gArr[i]) * heat);
            const cb = Math.round(bArr[i] + (22 - bArr[i]) * heat);

            const fadeIn = Math.min(1, localT * 3.4);
            const grainAlpha =
              aArr[i] * fadeIn * canvasAlpha * (0.78 + 0.22 * eased);

            ctx.fillStyle = `rgba(${cr},${cg},${cb},${grainAlpha.toFixed(3)})`;
            const sz = sizeArr[i] * (1 + inv * 0.48);
            ctx.fillRect(px - sz * 0.5, py - sz * 0.5, sz, sz);
          }
        }

        if (globalT < 1) {
          rafId = window.requestAnimationFrame(renderFrame);
        } else {
          revealFallback();
          ctx.clearRect(0, 0, canvasW, canvasH);
        }
      };

      rafId = window.requestAnimationFrame(renderFrame);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          observer.disconnect();
          void runParticleAssembly();
        }
      },
      { threshold: 0.15, rootMargin: "0px 0px -30px 0px" },
    );

    observer.observe(wrapper);

    return () => {
      cancelled = true;
      observer.disconnect();
      window.cancelAnimationFrame(rafId);
    };
  }, []);

  let wordIdx = 0;

  return (
    <div ref={wrapperRef} className="relative">
      <h2
        ref={headingRef}
        id={id}
        style={{ opacity: 0 }}
        className={className}
      >
        {structuredLines.map((tokens, lineIndex) => (
          <span key={lineIndex} className="block">
            {tokens.map((token, tokenIndex) => {
              if (token.isSpace) {
                return (
                  <span key={`sp-${lineIndex}-${tokenIndex}`}>{token.text}</span>
                );
              }
              const currentIdx = wordIdx++;
              return (
                <span
                  key={`w-${lineIndex}-${tokenIndex}`}
                  ref={(el) => {
                    wordRefs.current[currentIdx] = el;
                  }}
                  className={`${
                    token.italic
                      ? "font-serif font-normal italic tracking-[-0.01em]"
                      : ""
                  } ${token.accent ? "text-studio-accent" : ""}`}
                >
                  {token.text}
                </span>
              );
            })}
          </span>
        ))}
      </h2>

      <canvas
        ref={canvasRef}
        aria-hidden="true"
        style={{
          left: -PAD_X,
          top: -PAD_Y,
          width: `calc(100% + ${PAD_X * 2}px)`,
          height: `calc(100% + ${PAD_Y * 2}px)`,
        }}
        className={`pointer-events-none absolute z-20 ${
          canvasVisible ? "opacity-100" : "opacity-0"
        }`}
      />
    </div>
  );
}
