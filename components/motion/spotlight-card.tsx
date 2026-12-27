"use client";

import type { MouseEvent, ReactNode } from "react";

interface SpotlightCardProps {
  children: ReactNode;
  className?: string;
  onClick?: () => void;
  "data-cursor"?: string;
  as?: "div" | "article";
}

/**
 * Smoked-obsidian translucent card with tactile cursor-reactive warm #FF4D00
 * spotlight sheen driven directly via CSS custom properties (zero re-renders).
 */
export function SpotlightCard({
  children,
  className = "",
  onClick,
  "data-cursor": dataCursor,
  as: Tag = "div",
}: SpotlightCardProps) {
  const handleMouseMove = (event: MouseEvent<HTMLElement>) => {
    const el = event.currentTarget;
    const rect = el.getBoundingClientRect();
    el.style.setProperty("--spot-x", `${event.clientX - rect.left}px`);
    el.style.setProperty("--spot-y", `${event.clientY - rect.top}px`);
  };

  return (
    <Tag
      onMouseMove={handleMouseMove}
      onClick={onClick}
      data-cursor={dataCursor}
      className={`spotlight-surface ${className}`}
    >
      {children}
    </Tag>
  );
}
