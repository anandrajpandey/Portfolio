"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { motion } from "framer-motion";
import { ArrowLeft, ArrowRight } from "lucide-react";
import {
  workshopCategories as defaultWorkshopCategories,
  type WorkshopCategory,
} from "@/lib/data/workshop";
import { ParticleTitle } from "@/components/motion/particle-title";
import { ParticlePusher } from "@/components/motion/particle-pusher";
import { SpotlightCard } from "@/components/motion/spotlight-card";
import { Magnetic } from "@/components/motion/magnetic";

const SCROLL_SPEED_PX_PER_SEC = 82;
const RAIL_CYCLE_SPEED = 0.14; // Smooth left->right->left traversal speed for block + particle man

interface StackSectionProps {
  categoriesData?: WorkshopCategory[];
}

export function StackSection({
  categoriesData = defaultWorkshopCategories,
}: StackSectionProps) {
  const workshopCategories =
    categoriesData.length > 0 ? categoriesData : defaultWorkshopCategories;
  const loopedCategories = useMemo(
    () => [...workshopCategories, ...workshopCategories],
    [workshopCategories],
  );
  const sectionRef = useRef<HTMLElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const railRef = useRef<HTMLDivElement | null>(null);
  const blockGroupRef = useRef<HTMLDivElement | null>(null);
  const railFillRef = useRef<HTMLDivElement | null>(null);
  const slideRefs = useRef<Array<HTMLDivElement | null>>([]);

  const activeIndexRef = useRef(0);
  const railPctRef = useRef(0);
  const railDirRef = useRef<1 | -1>(1);
  const scrollPosRef = useRef(0);

  const [activeIndex, setActiveIndex] = useState(0);
  const [direction, setDirection] = useState<1 | -1>(1);
  const [isDragging, setIsDragging] = useState(false);
  const [isTabsHovered, setIsTabsHovered] = useState(false);
  const [isTrackHovered, setIsTrackHovered] = useState(false);
  const [isInView, setIsInView] = useState(false);

  const dragStateRef = useRef({
    active: false,
    startX: 0,
    startScrollLeft: 0,
  });

  const [activeTech, setActiveTech] = useState<{
    name: string;
    role: string;
    category: string;
  }>({
    name: workshopCategories[0]?.items[0]?.name ?? "",
    role: workshopCategories[0]?.items[0]?.role ?? "",
    category: workshopCategories[0]?.name ?? "",
  });

  const isPaused = isTabsHovered || isTrackHovered || isDragging;
  const isCycling = isInView && !isPaused;

  // Measure the exact width of one full category set for seamless infinite forward wrap
  const getLoopSetWidth = useCallback((): number => {
    const first = slideRefs.current[0];
    const secondSetFirst = slideRefs.current[workshopCategories.length];
    if (first && secondSetFirst) {
      return secondSetFirst.offsetLeft - first.offsetLeft;
    }
    return 0;
  }, [workshopCategories.length]);

  // Update the glowing rail block + Particle Man transform (0..1)
  const applyRailTransform = useCallback((pct: number) => {
    const clamped = Math.min(1, Math.max(0, pct));
    if (railFillRef.current) {
      railFillRef.current.style.width = `${(clamped * 100).toFixed(2)}%`;
    }
    if (railRef.current && blockGroupRef.current) {
      const railW = railRef.current.clientWidth;
      const blockW = 48;
      const travelX = clamped * Math.max(0, railW - blockW);
      blockGroupRef.current.style.transform = `translate3d(${travelX.toFixed(1)}px, 0, 0)`;
    }
  }, []);

  // Sync active category pill (0..5 — including Security & Databases!) from track scrollLeft
  const syncActivePill = useCallback((track: HTMLDivElement) => {
    const trackRect = track.getBoundingClientRect();
    const focalX = trackRect.left + Math.min(160, trackRect.width * 0.25);
    let closestIdx = 0;
    let minDist = Infinity;

    slideRefs.current.forEach((el, idx) => {
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const dist = Math.abs(rect.left - focalX);
      if (dist < minDist) {
        minDist = dist;
        closestIdx = idx % workshopCategories.length;
      }
    });

    if (closestIdx !== activeIndexRef.current) {
      activeIndexRef.current = closestIdx;
      setActiveIndex(closestIdx);
    }
  }, [workshopCategories.length]);

  // Only run continuous loop while #stack is visible in viewport
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      (entries) => setIsInView(Boolean(entries[0]?.isIntersecting)),
      { threshold: 0.15 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Keep pill & rail synchronized on manual scroll / resize
  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;

    const onScroll = () => {
      scrollPosRef.current = track.scrollLeft;
      syncActivePill(track);
    };

    const onResize = () => {
      syncActivePill(track);
      applyRailTransform(railPctRef.current);
    };

    onScroll();
    applyRailTransform(railPctRef.current);
    track.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize);
    return () => {
      track.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
    };
  }, [syncActivePill, applyRailTransform]);

  // Continuous 60 FPS Infinite Forward Slider Loop (Cloud -> ... -> Databases -> Cloud)
  // paired with the Particle Man pushing the block left->right then right->left on the rail below!
  useEffect(() => {
    if (!isCycling) return;
    const track = trackRef.current;
    if (!track) return;

    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }

    scrollPosRef.current = track.scrollLeft;
    let rafId = 0;
    let last = performance.now();

    const step = (now: number) => {
      rafId = window.requestAnimationFrame(step);
      const dt = Math.min(0.05, Math.max(0.001, (now - last) / 1000));
      last = now;

      // 1. Infinite continuous forward scroll of cards (wraps seamlessly after Databases -> Cloud)
      const loopW = getLoopSetWidth();
      if (loopW > 10) {
        let nextScroll = scrollPosRef.current + SCROLL_SPEED_PX_PER_SEC * dt;
        if (nextScroll >= loopW) {
          nextScroll -= loopW;
        }
        scrollPosRef.current = nextScroll;
        track.scrollLeft = nextScroll;
        syncActivePill(track);
      }

      // 2. Particle Man pushes the block smoothly left -> right then right -> left on the bottom rail
      let nextRail = railPctRef.current + railDirRef.current * RAIL_CYCLE_SPEED * dt;
      if (nextRail >= 1) {
        nextRail = 1;
        if (railDirRef.current !== -1) {
          railDirRef.current = -1;
          setDirection(-1);
        }
      } else if (nextRail <= 0) {
        nextRail = 0;
        if (railDirRef.current !== 1) {
          railDirRef.current = 1;
          setDirection(1);
        }
      }
      railPctRef.current = nextRail;
      applyRailTransform(nextRail);
    };

    rafId = window.requestAnimationFrame(step);
    return () => window.cancelAnimationFrame(rafId);
  }, [isCycling, getLoopSetWidth, syncActivePill, applyRailTransform]);

  const scrollToSlide = useCallback(
    (index: number) => {
      const total = workshopCategories.length;
      const normalized = ((index % total) + total) % total;
      const track = trackRef.current;
      const slide = slideRefs.current[normalized];
      if (!track || !slide) return;

      const targetLeft = Math.max(0, slide.offsetLeft - 24);
      track.scrollTo({ left: targetLeft, behavior: "smooth" });
      scrollPosRef.current = targetLeft;
      activeIndexRef.current = normalized;
      setActiveIndex(normalized);

      const nextPct = normalized / Math.max(1, total - 1);
      railPctRef.current = nextPct;
      applyRailTransform(nextPct);

      const cat = workshopCategories[normalized];
      if (cat?.items[0]) {
        setActiveTech({
          name: cat.items[0].name,
          role: cat.items[0].role,
          category: cat.name,
        });
      }
    },
    [applyRailTransform, workshopCategories],
  );

  // Desktop drag-to-slide with seamless loop wrapping
  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest("button")) return;
    const track = trackRef.current;
    if (!track) return;
    dragStateRef.current = {
      active: true,
      startX: e.clientX,
      startScrollLeft: track.scrollLeft,
    };
    setIsDragging(true);
  };

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragStateRef.current.active || !trackRef.current) return;
    const dx = e.clientX - dragStateRef.current.startX;
    const loopW = getLoopSetWidth();
    let nextLeft = dragStateRef.current.startScrollLeft - dx * 1.15;
    if (loopW > 10) {
      if (nextLeft < 0) nextLeft += loopW;
      if (nextLeft >= loopW) nextLeft -= loopW;
    }
    trackRef.current.scrollLeft = nextLeft;
    scrollPosRef.current = trackRef.current.scrollLeft;
    syncActivePill(trackRef.current);
  };

  const endDrag = () => {
    dragStateRef.current.active = false;
    setIsDragging(false);
  };

  return (
    <section
      id="stack"
      ref={sectionRef}
      aria-labelledby="stack-heading"
      className="relative z-10 scroll-mt-16 overflow-hidden py-24 text-studio-paper sm:py-32"
    >
      {/* Soft radial obsidian depth pool */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_70%_55%_at_50%_45%,rgba(17,17,21,0.7),transparent_78%)]"
      />

      <div className="studio-container relative z-10">
        {/* Top Editorial Row */}
        <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
          <div>
            <span className="eyebrow-pill">
              <span className="h-1.5 w-1.5 rounded-full bg-studio-accent" />
              03 / Technical Stack
            </span>
            <ParticleTitle
              id="stack-heading"
              className="mt-6 font-display text-4xl font-semibold leading-[0.98] tracking-[-0.04em] sm:text-6xl"
              lines={[
                [
                  { text: "TOOLS " },
                  { text: "in production", italic: true, accent: true },
                ],
              ]}
            />
          </div>

          {/* Live Telemetry Readout Pill */}
          <div
            aria-live="polite"
            className="inline-flex max-w-lg items-center gap-3 rounded-full border border-white/10 bg-[#0E0E12]/90 px-5 py-3 font-mono text-xs backdrop-blur-md"
          >
            <span className="relative flex h-2 w-2 flex-shrink-0">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-studio-volt opacity-75" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-studio-volt" />
            </span>
            <span className="uppercase tracking-wider text-studio-paper">
              {activeTech.name}
            </span>
            <span className="text-white/25">—</span>
            <span className="truncate text-[#F2F1EC]/70">{activeTech.role}</span>
          </div>
        </div>

        {/* Category Jump Tabs — Hovering here stops cycling and makes the particle man disappear! */}
        <div
          onMouseEnter={() => setIsTabsHovered(true)}
          onMouseLeave={() => setIsTabsHovered(false)}
          onFocus={() => setIsTabsHovered(true)}
          onBlur={() => setIsTabsHovered(false)}
          className="mt-10 flex flex-wrap items-center justify-between gap-4 border-y border-white/10 py-4"
        >
          <div
            role="tablist"
            aria-label="Jump to stack category"
            className="flex flex-wrap gap-1.5"
          >
            {workshopCategories.map((cat, idx) => {
              const isActive = activeIndex === idx;
              return (
                <button
                  key={cat.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => scrollToSlide(idx)}
                  className={`relative rounded-full px-4 py-2 font-mono text-[11px] uppercase tracking-[0.16em] transition-colors ${
                    isActive
                      ? "text-white"
                      : "text-studio-muted hover:text-studio-paper"
                  }`}
                >
                  {isActive ? (
                    <motion.span
                      layoutId="stack-slider-pill"
                      transition={{ type: "spring", stiffness: 360, damping: 28 }}
                      className="absolute inset-0 rounded-full bg-studio-accent shadow-[0_0_20px_rgba(255,77,0,0.35)]"
                    />
                  ) : null}
                  <span className="relative z-10">{cat.name}</span>
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-3">
            <span className="font-mono text-xs tabular-nums text-studio-muted">
              <span className="text-studio-accent">
                {String(activeIndex + 1).padStart(2, "0")}
              </span>
              {" / "}
              {String(workshopCategories.length).padStart(2, "0")}
            </span>

            <div className="flex items-center gap-2">
              <Magnetic strength={0.2}>
                <button
                  type="button"
                  onClick={() => scrollToSlide(activeIndex - 1)}
                  aria-label="Previous stack category"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-[#0E0E12] text-studio-paper transition-colors hover:border-studio-accent hover:bg-studio-accent hover:text-white"
                >
                  <ArrowLeft className="h-4 w-4" />
                </button>
              </Magnetic>
              <Magnetic strength={0.2}>
                <button
                  type="button"
                  onClick={() => scrollToSlide(activeIndex + 1)}
                  aria-label="Next stack category"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-[#0E0E12] text-studio-paper transition-colors hover:border-studio-accent hover:bg-studio-accent hover:text-white"
                >
                  <ArrowRight className="h-4 w-4" />
                </button>
              </Magnetic>
            </div>
          </div>
        </div>
      </div>

      {/* Continuous Infinite Forward Horizontal Slider Track */}
      <div
        onMouseEnter={() => setIsTrackHovered(true)}
        onMouseLeave={() => setIsTrackHovered(false)}
        className="relative z-10 mt-10"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-0 z-20 hidden w-16 bg-gradient-to-r from-[#0A0A0B] to-transparent lg:block"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-0 z-20 hidden w-24 bg-gradient-to-l from-[#0A0A0B] to-transparent lg:block"
        />

        <div
          ref={trackRef}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={endDrag}
          onPointerLeave={endDrag}
          data-cursor={isDragging ? "DRAGGING" : "DRAG ↔"}
          className={`flex gap-6 overflow-x-auto px-5 pb-6 pt-2 sm:px-8 lg:px-14 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden ${
            isDragging ? "cursor-grabbing select-none" : "cursor-grab"
          }`}
        >
          {loopedCategories.map((category, rawIdx) => {
            const logicalIdx = rawIdx % workshopCategories.length;
            const isCurrent = activeIndex === logicalIdx;

            return (
              <div
                key={`${category.id}-${rawIdx}`}
                ref={(el) => {
                  slideRefs.current[rawIdx] = el;
                }}
                aria-hidden={rawIdx >= workshopCategories.length}
                className="w-[86vw] max-w-[460px] flex-shrink-0 sm:w-[430px] lg:w-[460px]"
              >
                <motion.div
                  animate={{
                    scale: isCurrent ? 1 : 0.975,
                    opacity: isCurrent ? 1 : 0.82,
                  }}
                  transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                  className="h-full"
                >
                  <SpotlightCard
                    className={`flex h-full min-h-[300px] flex-col justify-between rounded-3xl p-7 sm:p-8 ${
                      isCurrent ? "!border-studio-accent/40" : ""
                    }`}
                  >
                    <div className="relative z-10">
                      <div className="flex items-baseline justify-between border-b border-white/[0.08] pb-4">
                        <div>
                          <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-studio-accent">
                            CATEGORY {category.index}
                          </span>
                          <h3 className="mt-1.5 font-display text-2xl font-semibold text-studio-paper sm:text-3xl">
                            {category.name}
                          </h3>
                        </div>
                        <span className="rounded-full border border-white/10 bg-[#0E0E12] px-3 py-1 font-mono text-[10px] text-studio-muted">
                          {String(category.items.length).padStart(2, "0")} TOOLS
                        </span>
                      </div>

                      <p className="mt-4 text-sm leading-relaxed text-[#F2F1EC]/65">
                        {category.annotation}
                      </p>

                      <div className="mt-6 flex flex-wrap gap-2">
                        {category.items.map((item) => {
                          const isFocused = activeTech.name === item.name;
                          return (
                            <button
                              key={item.name}
                              type="button"
                              tabIndex={rawIdx >= workshopCategories.length ? -1 : 0}
                              onMouseEnter={() =>
                                setActiveTech({
                                  name: item.name,
                                  role: item.role,
                                  category: category.name,
                                })
                              }
                              onFocus={() =>
                                setActiveTech({
                                  name: item.name,
                                  role: item.role,
                                  category: category.name,
                                })
                              }
                              onClick={() => {
                                setActiveTech({
                                  name: item.name,
                                  role: item.role,
                                  category: category.name,
                                });
                                scrollToSlide(logicalIdx);
                              }}
                              className={`rounded-full border px-3.5 py-1.5 font-mono text-xs transition-all duration-200 ${
                                isFocused
                                  ? "border-studio-accent bg-studio-accent text-white shadow-[0_0_16px_rgba(255,77,0,0.35)]"
                                  : "border-white/10 bg-[#0E0E12] text-[#F2F1EC]/85 hover:border-studio-accent/55 hover:text-white"
                              }`}
                            >
                              {item.name}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div className="relative z-10 mt-8 flex items-center justify-between border-t border-white/[0.08] pt-4 font-mono text-[10px] uppercase tracking-[0.18em] text-studio-muted">
                      <span>HOVER TABS TO PAUSE</span>
                      <span className={isCurrent ? "text-studio-accent" : ""}>
                        {isCurrent ? "ACTIVE" : "SLIDE"}
                      </span>
                    </div>
                  </SpotlightCard>
                </motion.div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Bottom Interactive Rail: Moving Luminous Block + Particle Man Pushing It Left->Right then Right->Left */}
      <div className="studio-container relative z-10 mt-10">
        <div className="relative px-14 pt-14 sm:px-16">
          <div
            ref={railRef}
            className="relative h-[3px] w-full rounded-full bg-white/10"
          >
            <div
              ref={railFillRef}
              className="h-full rounded-full bg-gradient-to-r from-studio-accent/55 via-studio-accent to-studio-amber"
              style={{ width: "0%" }}
            />

            <div
              ref={blockGroupRef}
              className="pointer-events-none absolute bottom-0 left-0 will-change-transform"
              style={{ transform: "translate3d(0px, 0, 0)" }}
            >
              {/* Particle Man pushes left->right (+1) and flips to push right->left (-1); dissolves when paused */}
              <div
                className={`absolute bottom-[1px] transition-[left,right] duration-300 ${
                  direction === 1 ? "right-[44px]" : "left-[44px]"
                }`}
              >
                <ParticlePusher direction={direction} active={isCycling} />
              </div>

              <div className="relative h-6 w-12 rounded-md border border-studio-accent bg-gradient-to-br from-[#23140E] via-[#15151A] to-[#0E0E12] shadow-[0_0_20px_rgba(255,77,0,0.45)]">
                <span className="absolute inset-x-1.5 top-1 h-[2px] rounded-full bg-studio-amber/80" />
                <span className="absolute bottom-1 left-1/2 h-1 w-4 -translate-x-1/2 rounded-full bg-studio-accent/70" />
              </div>
            </div>
          </div>

          <div className="mt-3 flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.2em] text-studio-muted">
            <span>{workshopCategories[0]?.name ?? "CLOUD"}</span>
            <span>
              {workshopCategories[workshopCategories.length - 1]?.name ??
                "DATABASES"}
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
