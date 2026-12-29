"use client";

import { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { ArrowDownRight, ArrowUpRight } from "lucide-react";
import { profile as defaultProfile } from "@/lib/data/profile";
import type { ProfileData } from "@/lib/cms/types";
import { HeroWebGLScene } from "@/components/hero/hero-webgl-scene";
import { Magnetic } from "@/components/motion/magnetic";
import { RollingText } from "@/components/motion/rolling-text";
import { SplitReveal } from "@/components/motion/split-reveal";

interface HeroSectionProps {
  profileData?: ProfileData;
  projectCount?: number;
}

export function HeroSection({
  profileData = defaultProfile,
  projectCount = 5,
}: HeroSectionProps) {
  const profile = profileData;
  const sectionRef = useRef<HTMLElement | null>(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end start"],
  });

  const headlineY = useTransform(scrollYProgress, [0, 1], [0, 72]);
  const headlineOpacity = useTransform(scrollYProgress, [0, 0.85], [1, 0.2]);

  return (
    <section
      id="top"
      ref={sectionRef}
      aria-labelledby="hero-display-title"
      className="relative flex min-h-screen flex-col justify-between overflow-hidden bg-studio-black pt-24 text-studio-paper sm:pt-28"
    >
      {/* Independent Multi-Layer WebGL Scene: Obsidian Atmosphere, Volumetric Clouds, 65k GPU Particle Portrait, Foreground Mist */}
      <HeroWebGLScene />

      {/* Subtle protective readability scrims preserving full WebGL cloud & particle clarity */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[2] bg-[radial-gradient(ellipse_52%_44%_at_26%_52%,rgba(10,10,11,0.44),transparent_72%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 z-[2] h-36 bg-gradient-to-b from-studio-black/65 via-studio-black/25 to-transparent"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 z-[2] h-36 bg-gradient-to-t from-studio-black via-studio-black/65 to-transparent"
      />

      {/* Editorial HUD Overlay — pointer-events-none so cursor glides freely through the clouds & particle portrait */}
      <div className="studio-container pointer-events-none relative z-10 flex flex-1 flex-col justify-between pb-9 pt-6 sm:pb-12 sm:pt-10">
        {/* Top Status Ribbon */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
          className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-4"
        >
          <div className="inline-flex items-center gap-2.5 font-mono text-[11px] uppercase tracking-[0.2em] text-studio-paper/90 [text-shadow:0_2px_12px_rgba(10,10,11,0.95)]">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-studio-volt opacity-75" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-studio-volt" />
            </span>
            <span>{profile.availability}</span>
          </div>

          <p className="rounded-full border border-white/10 bg-[#0A0A0B]/60 px-3.5 py-1 font-mono text-[11px] uppercase tracking-[0.18em] text-[#F2F1EC]/85 backdrop-blur-sm [text-shadow:0_1px_10px_rgba(10,10,11,0.95)]">
            {profile.certificationShort}
          </p>
        </motion.div>

        {/* Main Editorial Framing */}
        <motion.div
          style={{ y: headlineY, opacity: headlineOpacity }}
          className="my-auto py-8 sm:py-12 lg:py-14"
        >
          <h1
            id="hero-display-title"
            className="max-w-5xl font-display text-[clamp(2.65rem,7.8vw,7.4rem)] font-semibold leading-[0.94] tracking-[-0.045em] text-studio-paper [text-shadow:0_6px_32px_rgba(10,10,11,0.85)]"
          >
            <SplitReveal immediate delay={0.14}>
              <span>BUILDING </span>
              <span className="font-serif font-normal italic tracking-[-0.01em] text-studio-accent">
                resilient
              </span>
            </SplitReveal>
            <SplitReveal immediate delay={0.26}>
              <span>CLOUD &amp; BACKEND</span>
            </SplitReveal>
            <SplitReveal immediate delay={0.38}>
              <span className="inline-flex flex-wrap items-baseline gap-x-4 sm:gap-x-5">
                <span>SYSTEMS</span>
                <span className="font-serif text-[0.7em] font-normal italic text-[#F2F1EC]/90 [text-shadow:0_4px_26px_rgba(10,10,11,0.95)]">
                  without compromise.
                </span>
              </span>
            </SplitReveal>
          </h1>

          {/* Supporting Bio + Magnetic CTAs */}
          <div className="mt-10 grid items-end gap-8 lg:mt-16 lg:grid-cols-12">
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.5, ease: [0.16, 1, 0.3, 1] }}
              className="max-w-md lg:col-span-5"
            >
              <p className="text-sm leading-relaxed text-[#F2F1EC]/85 [text-shadow:0_2px_18px_rgba(10,10,11,0.95)] sm:text-base">
                {profile.headlineSupport}
              </p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.6, ease: [0.16, 1, 0.3, 1] }}
              className="pointer-events-auto flex flex-wrap items-center gap-3.5 lg:col-span-7 lg:justify-end"
            >
              <Magnetic strength={0.24}>
                <a
                  href="#work"
                  data-cursor="EXPLORE"
                  className="group relative inline-flex items-center gap-3 overflow-hidden rounded-full bg-studio-paper px-7 py-4 font-mono text-xs font-semibold uppercase tracking-[0.16em] text-[#0A0A0B] transition-colors duration-300 hover:bg-studio-accent hover:text-white"
                >
                  <RollingText text="Selected Work" />
                  <ArrowDownRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:translate-y-0.5" />
                </a>
              </Magnetic>

              <Magnetic strength={0.22}>
                <a
                  href={profile.resume}
                  target="_blank"
                  rel="noreferrer"
                  data-cursor="OPEN ↗"
                  className="group inline-flex items-center gap-2.5 rounded-full border border-white/20 bg-[#0A0A0B]/70 px-6 py-4 font-mono text-xs uppercase tracking-[0.16em] text-studio-paper backdrop-blur-md transition-colors hover:border-studio-accent hover:bg-[#111115]/90"
                >
                  <RollingText text="Download Resume" />
                  <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </a>
              </Magnetic>
            </motion.div>
          </div>
        </motion.div>

        {/* Bottom Architectural Metadata Bar */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.8, delay: 0.72 }}
          className="flex flex-col gap-3 border-t border-white/10 pt-4 font-mono text-[11px] uppercase tracking-[0.16em] text-[#F2F1EC]/70 [text-shadow:0_2px_14px_rgba(10,10,11,0.98)] md:flex-row md:items-center md:justify-between"
        >
          <div className="whitespace-nowrap">
            <span className="text-studio-paper">ANAND RAJ PANDEY</span>
            <span className="mx-2 text-white/25">—</span>
            <span>{profile.location}</span>
          </div>

          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 md:justify-center">
            <span className="whitespace-nowrap">
              {String(projectCount).padStart(2, "0")} CASE STUDIES
            </span>
            <span className="text-white/25">·</span>
            <span>AWS</span>
            <span className="text-white/25">·</span>
            <span>SECURITY</span>
            <span className="text-white/25">·</span>
            <span className="whitespace-nowrap">AI CI/CD</span>
          </div>

          <div className="pointer-events-auto flex items-center gap-3 whitespace-nowrap">
            <a
              href={profile.github}
              target="_blank"
              rel="noreferrer"
              data-cursor="OPEN ↗"
              className="transition-colors hover:text-studio-accent"
            >
              GitHub ↗
            </a>
            <span className="text-white/20">/</span>
            <a
              href={profile.linkedin}
              target="_blank"
              rel="noreferrer"
              data-cursor="OPEN ↗"
              className="transition-colors hover:text-studio-accent"
            >
              LinkedIn ↗
            </a>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
