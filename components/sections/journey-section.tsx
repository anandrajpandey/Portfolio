"use client";

import { useRef } from "react";
import Image from "next/image";
import { motion, useScroll, useSpring } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import {
  journeyEntries as defaultJourneyEntries,
  type JourneyEntry,
} from "@/lib/data/journey";
import { ParticleTitle } from "@/components/motion/particle-title";
import { SpotlightCard } from "@/components/motion/spotlight-card";
import { Magnetic } from "@/components/motion/magnetic";

interface JourneySectionProps {
  entriesData?: JourneyEntry[];
}

export function JourneySection({
  entriesData = defaultJourneyEntries,
}: JourneySectionProps) {
  const journeyEntries = entriesData;
  const railRef = useRef<HTMLDivElement | null>(null);
  const { scrollYProgress } = useScroll({
    target: railRef,
    offset: ["start 75%", "end 65%"],
  });
  const scaleY = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 26,
    restDelta: 0.001,
  });

  const certification = journeyEntries.find(
    (e) => e.category === "CERTIFICATION",
  );
  const timelineItems = journeyEntries.filter(
    (e) => e.category !== "CERTIFICATION",
  );

  return (
    <section
      id="journey"
      aria-labelledby="journey-heading"
      className="relative z-10 scroll-mt-16 py-24 text-studio-paper sm:py-32"
    >
      <div className="studio-container">
        <div className="flex flex-col justify-between gap-8 border-b border-white/10 pb-10 lg:flex-row lg:items-end">
          <div>
            <span className="eyebrow-pill">
              <span className="h-1.5 w-1.5 rounded-full bg-studio-accent" />
              04 / Experience &amp; Credentials
            </span>
            <ParticleTitle
              id="journey-heading"
              className="mt-6 font-display text-4xl font-semibold leading-[0.98] tracking-[-0.04em] text-studio-paper sm:text-6xl"
              lines={[
                [
                  { text: "VERIFIED " },
                  { text: "track record", italic: true, accent: true },
                ],
                [{ text: "& MILESTONES." }],
              ]}
            />
          </div>

          <p className="max-w-md text-sm leading-relaxed text-[#F2F1EC]/70 sm:text-base lg:text-right">
            AWS cloud certification, software development and cybersecurity
            internship experience, and computer science foundations.
          </p>
        </div>

        {/* AWS Certified Developer Associate Dark Spotlight Card with Warm Ambient Rim */}
        {certification ? (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
            className="mt-12"
          >
            <SpotlightCard className="relative overflow-hidden rounded-3xl p-8 sm:p-10">
              {/* Subtle upper-right warm amber rim light echoing the hero atmosphere */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-[radial-gradient(circle,rgba(255,77,0,0.22)_0%,rgba(255,140,66,0.06)_45%,transparent_72%)]"
              />

              <div className="relative z-10 grid items-center gap-8 lg:grid-cols-12">
                <div className="flex justify-start lg:col-span-2">
                  {certification.badgeImage ? (
                    <div className="rounded-2xl border border-white/15 bg-[#0E0E12]/90 p-4 shadow-[0_12px_36px_rgba(0,0,0,0.6)]">
                      <Image
                        src={certification.badgeImage}
                        alt="AWS Certified Developer Associate badge"
                        width={120}
                        height={120}
                        loading="lazy"
                        className="h-24 w-24 object-contain sm:h-28 sm:w-28"
                      />
                    </div>
                  ) : null}
                </div>

                <div className="lg:col-span-7">
                  <div className="flex flex-wrap items-center gap-3 font-mono text-[11px] uppercase tracking-[0.18em]">
                    <span className="inline-flex items-center gap-2 rounded-full border border-studio-accent/40 bg-studio-accent/15 px-3 py-0.5 text-studio-amber">
                      <span className="h-1.5 w-1.5 rounded-full bg-studio-accent" />
                      {certification.period}
                    </span>
                    <span className="text-studio-muted">
                      {certification.organization}
                    </span>
                  </div>
                  <h3 className="mt-3 font-display text-2xl font-semibold tracking-tight text-studio-paper sm:text-3xl">
                    {certification.title}
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-[#F2F1EC]/75 sm:text-base">
                    {certification.summary}
                  </p>
                </div>

                <div className="flex lg:col-span-3 lg:justify-end">
                  {certification.verificationUrl ? (
                    <Magnetic strength={0.22}>
                      <a
                        href={certification.verificationUrl}
                        target="_blank"
                        rel="noreferrer"
                        data-cursor="VERIFY ↗"
                        className="inline-flex items-center gap-2 rounded-full bg-studio-paper px-6 py-3.5 font-mono text-xs font-semibold uppercase tracking-[0.16em] text-[#0A0A0B] transition-colors hover:bg-studio-accent hover:text-white"
                      >
                        {certification.verificationLabel ?? "Verify on Credly"}
                        <ArrowUpRight className="h-4 w-4" />
                      </a>
                    </Magnetic>
                  ) : null}
                </div>
              </div>
            </SpotlightCard>
          </motion.div>
        ) : null}

        {/* Luminous Scroll-Linked Vertical Progress Rail Timeline */}
        <div ref={railRef} className="relative mt-16 pl-8 sm:pl-14">
          {/* Recessed Track Rail */}
          <div
            aria-hidden="true"
            className="absolute bottom-2 left-[11px] top-2 w-[2px] bg-white/10 sm:left-[15px]"
          />
          {/* Luminous #FF4D00 Scroll-Progress Rail */}
          <motion.div
            aria-hidden="true"
            style={{ scaleY, transformOrigin: "top" }}
            className="absolute bottom-2 left-[11px] top-2 w-[2px] bg-gradient-to-b from-studio-accent via-studio-amber to-studio-accent shadow-[0_0_14px_rgba(255,77,0,0.75)] sm:left-[15px]"
          />

          <ol className="space-y-8">
            {timelineItems.map((entry, idx) => (
              <motion.li
                key={entry.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{
                  duration: 0.65,
                  delay: idx * 0.08,
                  ease: [0.16, 1, 0.3, 1],
                }}
                className="relative"
              >
                {/* Glowing Obsidian Node Marker */}
                <span
                  aria-hidden="true"
                  className="absolute -left-8 top-8 flex h-6 w-6 items-center justify-center rounded-full border border-studio-accent bg-[#0A0A0B] ring-4 ring-[#FF4D00]/20 sm:-left-14 sm:h-8 sm:w-8"
                >
                  <span className="h-2 w-2 rounded-full bg-studio-accent shadow-[0_0_10px_rgba(255,77,0,0.9)]" />
                </span>

                <SpotlightCard className="rounded-3xl p-7 sm:p-9">
                  <div className="relative z-10">
                    <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] uppercase tracking-[0.18em]">
                      <span className="text-studio-accent">
                        {entry.category} · {entry.period}
                      </span>
                      <span className="text-studio-muted">
                        {entry.organization}
                        {entry.location ? ` / ${entry.location}` : ""}
                      </span>
                    </div>

                    <h3 className="mt-3 font-display text-2xl font-semibold tracking-tight text-studio-paper sm:text-3xl">
                      {entry.title}
                    </h3>
                    <p className="mt-3 max-w-3xl text-sm leading-relaxed text-[#F2F1EC]/72 sm:text-base">
                      {entry.summary}
                    </p>

                    <ul className="mt-5 space-y-2.5 border-t border-white/[0.08] pt-5">
                      {entry.details.map((detail) => (
                        <li
                          key={detail}
                          className="flex gap-3 text-sm leading-relaxed text-[#F2F1EC]/85"
                        >
                          <span className="mt-2 h-1.5 w-1.5 flex-shrink-0 rounded-full bg-studio-accent" />
                          <span>{detail}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </SpotlightCard>
              </motion.li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
