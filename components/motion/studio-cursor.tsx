"use client";

import { useEffect, useRef, useState } from "react";

export function StudioCursor() {
  const [enabled, setEnabled] = useState(false);
  const [label, setLabel] = useState<string | null>(null);
  const [isPointer, setIsPointer] = useState(false);
  const [isDown, setIsDown] = useState(false);
  const [visible, setVisible] = useState(false);

  const ringRef = useRef<HTMLDivElement | null>(null);
  const dotRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const finePointer = window.matchMedia("(pointer: fine)").matches;
    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    if (!finePointer || reducedMotion) return;
    setEnabled(true);

    let mouseX = -100;
    let mouseY = -100;
    let ringX = -100;
    let ringY = -100;
    let rafId = 0;

    const onMove = (event: MouseEvent) => {
      mouseX = event.clientX;
      mouseY = event.clientY;
      setVisible(true);

      const target = event.target as HTMLElement | null;
      const cursorEl = target?.closest<HTMLElement>("[data-cursor]");
      const interactiveEl = target?.closest<HTMLElement>(
        "a, button, [role='button'], input, textarea",
      );

      if (cursorEl?.dataset.cursor) {
        setLabel(cursorEl.dataset.cursor);
        setIsPointer(true);
      } else {
        setLabel(null);
        setIsPointer(Boolean(interactiveEl));
      }
    };

    const onLeave = () => setVisible(false);
    const onDown = () => setIsDown(true);
    const onUp = () => setIsDown(false);

    const animate = () => {
      ringX += (mouseX - ringX) * 0.16;
      ringY += (mouseY - ringY) * 0.16;

      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${mouseX}px, ${mouseY}px, 0) translate(-50%, -50%)`;
      }
      if (ringRef.current) {
        ringRef.current.style.transform = `translate3d(${ringX}px, ${ringY}px, 0) translate(-50%, -50%)`;
      }

      rafId = window.requestAnimationFrame(animate);
    };

    window.addEventListener("mousemove", onMove, { passive: true });
    document.addEventListener("mouseleave", onLeave);
    window.addEventListener("mousedown", onDown);
    window.addEventListener("mouseup", onUp);
    rafId = window.requestAnimationFrame(animate);

    return () => {
      window.removeEventListener("mousemove", onMove);
      document.removeEventListener("mouseleave", onLeave);
      window.removeEventListener("mousedown", onDown);
      window.removeEventListener("mouseup", onUp);
      window.cancelAnimationFrame(rafId);
    };
  }, []);

  if (!enabled) return null;

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none fixed inset-0 z-[120] hidden transition-opacity duration-300 lg:block ${
        visible ? "opacity-100" : "opacity-0"
      }`}
    >
      {/* Trailing Physics Ring / Context Pill */}
      <div
        ref={ringRef}
        className="fixed left-0 top-0 will-change-transform"
      >
        <div
          className={`flex items-center justify-center rounded-full transition-all duration-300 ease-expo ${
            label
              ? "h-10 min-w-[96px] bg-studio-accent px-4 text-white shadow-[0_8px_30px_rgba(255,77,0,0.32)]"
              : isPointer
                ? "h-12 w-12 border border-studio-accent bg-studio-accent/15"
                : "h-9 w-9 border border-white/40 mix-blend-difference"
          } ${isDown ? "scale-90" : "scale-100"}`}
        >
          {label ? (
            <span className="whitespace-nowrap font-mono text-[10px] font-semibold uppercase tracking-[0.18em]">
              {label}
            </span>
          ) : null}
        </div>
      </div>

      {/* Precision Center Dot */}
      <div
        ref={dotRef}
        className={`fixed left-0 top-0 h-1.5 w-1.5 rounded-full bg-white mix-blend-difference transition-opacity duration-200 will-change-transform ${
          label ? "opacity-0" : "opacity-100"
        }`}
      />
    </div>
  );
}
