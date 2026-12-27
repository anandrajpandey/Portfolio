"use client";

import { useRef, type ReactNode } from "react";
import { motion, useInView, useReducedMotion } from "framer-motion";

interface SplitRevealProps {
  children: ReactNode;
  delay?: number;
  className?: string;
  immediate?: boolean;
}

/**
 * Masked upward typography reveal.
 * Attaches IntersectionObserver (`useInView`) to the non-translated outer mask
 * container so translated children inside `overflow-hidden` ALWAYS reveal reliably.
 */
export function SplitReveal({
  children,
  delay = 0,
  className = "",
  immediate = false,
}: SplitRevealProps) {
  const containerRef = useRef<HTMLSpanElement | null>(null);
  const prefersReduced = useReducedMotion();
  const isInView = useInView(containerRef, { once: true, amount: 0.1 });

  const shouldReveal = Boolean(prefersReduced || immediate || isInView);

  return (
    <span ref={containerRef} className={`block overflow-hidden ${className}`}>
      <motion.span
        initial={prefersReduced ? false : { y: "105%", opacity: 0 }}
        animate={
          shouldReveal
            ? { y: "0%", opacity: 1 }
            : { y: "105%", opacity: 0 }
        }
        transition={
          prefersReduced
            ? { duration: 0 }
            : {
                duration: immediate ? 0.9 : 0.82,
                delay,
                ease: [0.16, 1, 0.3, 1],
              }
        }
        className="block will-change-transform"
      >
        {children}
      </motion.span>
    </span>
  );
}
