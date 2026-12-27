"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";

const STORAGE_KEY = "arp_studio_intro_seen";

export function Preloader() {
  const [visible, setVisible] = useState(false);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    const alreadySeen = window.sessionStorage.getItem(STORAGE_KEY) === "1";

    if (prefersReduced || alreadySeen) {
      return;
    }

    setVisible(true);
    let current = 0;
    const start = performance.now();
    const duration = 950;
    let rafId = 0;

    const tick = (now: number) => {
      const elapsed = now - start;
      const t = Math.min(1, elapsed / duration);
      // Fast easeOutExpo progression so counter feels snappy and editorial
      const eased = t === 1 ? 1 : 1 - Math.pow(2, -10 * t);
      current = Math.round(eased * 100);
      setProgress(current);

      if (t < 1) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        window.sessionStorage.setItem(STORAGE_KEY, "1");
        window.setTimeout(() => setVisible(false), 180);
      }
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, []);

  return (
    <AnimatePresence>
      {visible ? (
        <motion.div
          key="studio-preloader"
          initial={{ y: 0 }}
          exit={{
            y: "-100%",
            transition: { duration: 0.85, ease: [0.76, 0, 0.24, 1] },
          }}
          aria-hidden="true"
          className="fixed inset-0 z-[150] flex flex-col justify-between bg-studio-black px-6 py-8 text-studio-paper sm:px-12 sm:py-10"
        >
          <div className="flex items-center justify-between font-mono text-[11px] uppercase tracking-[0.22em] text-studio-muted">
            <span>ANAND RAJ PANDEY®</span>
            <span>BENGALURU / CLOUD &amp; BACKEND</span>
          </div>

          <div className="my-auto flex flex-col items-start gap-4">
            <p className="font-mono text-xs uppercase tracking-[0.22em] text-studio-accent">
              INITIALIZING SYSTEMS
            </p>
            <div className="font-display text-[clamp(4.5rem,16vw,13rem)] font-semibold leading-none tracking-[-0.05em] tabular-nums">
              {String(progress).padStart(3, "0")}
              <span className="text-studio-accent">%</span>
            </div>
          </div>

          <div className="space-y-3">
            <div className="h-[2px] w-full overflow-hidden bg-white/10">
              <div
                className="h-full bg-studio-accent transition-[width] duration-75"
                style={{ width: `${progress}%` }}
              />
            </div>
            <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.2em] text-studio-muted">
              <span>AWS DVA-C02 · DISTRIBUTED SYSTEMS</span>
              <span>FOLIO &apos;26</span>
            </div>
          </div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
