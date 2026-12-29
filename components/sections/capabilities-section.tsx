"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Plus } from "lucide-react";
import {
  capabilities as defaultCapabilities,
  type CapabilityItem,
} from "@/lib/data/profile";
import { ParticleTitle } from "@/components/motion/particle-title";
import { SpotlightCard } from "@/components/motion/spotlight-card";

interface CapabilitiesSectionProps {
  capabilitiesData?: CapabilityItem[];
  projectCount?: number;
}

export function CapabilitiesSection({
  capabilitiesData = defaultCapabilities,
  projectCount = 5,
}: CapabilitiesSectionProps) {
  const capabilities = capabilitiesData;
  const [openId, setOpenId] = useState<string>(capabilities[0]?.id ?? "");

  return (
    <section
      id="capabilities"
      aria-labelledby="capabilities-heading"
      className="relative z-10 scroll-mt-16 py-24 text-studio-paper sm:py-32"
    >
      <div className="studio-container">
        <div className="grid gap-14 lg:grid-cols-12">
          {/* Sticky Editorial Left Column with subtle warm upper-left mist glow */}
          <div className="relative lg:sticky lg:top-28 lg:col-span-5 lg:self-start">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -left-20 -top-16 h-72 w-72 rounded-full bg-[radial-gradient(circle,rgba(255,77,0,0.12)_0%,transparent_70%)]"
            />

            <div className="relative z-10">
              <span className="eyebrow-pill">
                <span className="h-1.5 w-1.5 rounded-full bg-studio-accent" />
                02 / Capabilities
              </span>

              <ParticleTitle
                id="capabilities-heading"
                className="mt-6 font-display text-4xl font-semibold leading-[0.98] tracking-[-0.04em] text-studio-paper sm:text-5xl lg:text-6xl"
                lines={[
                  [{ text: "ARCHITECTURE" }],
                  [{ text: "built to hold up", italic: true, accent: true }],
                  [{ text: "IN PRODUCTION." }],
                ]}
              />

              <p className="mt-6 max-w-md text-sm leading-relaxed text-[#F2F1EC]/70 sm:text-base">
                I combine AWS cloud architecture, typed backend engineering, and
                real-world web security testing so systems ship fast and stay
                maintainable under load.
              </p>

              {/* Compact Editorial Key Specs */}
              <div className="mt-10 grid grid-cols-2 gap-4 border-t border-white/10 pt-6">
                <div className="rounded-2xl border border-white/[0.08] bg-[#111115]/70 p-4 backdrop-blur-md">
                  <p className="font-display text-3xl font-semibold text-studio-paper">
                    DVA-C02
                  </p>
                  <p className="mt-1 font-mono text-[10px] uppercase tracking-[0.18em] text-studio-muted">
                    AWS Certified Developer
                  </p>
                </div>
                <div className="rounded-2xl border border-white/[0.08] bg-[#111115]/70 p-4 backdrop-blur-md">
                  <p className="font-display text-3xl font-semibold text-studio-paper">
                    {String(projectCount).padStart(2, "0")}+
                  </p>
                  <p className="mt-1 font-mono text-[10px] uppercase tracking-[0.18em] text-studio-muted">
                    Cloud &amp; Security Builds
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Right Interactive Expanding Smoked-Glass Capability Strips */}
          <div className="space-y-4 lg:col-span-7">
            {capabilities.map((cap) => {
              const isOpen = openId === cap.id;

              return (
                <SpotlightCard
                  key={cap.id}
                  className={`overflow-hidden rounded-3xl transition-colors ${
                    isOpen ? "!border-studio-accent/35" : ""
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setOpenId(isOpen ? "" : cap.id)}
                    aria-expanded={isOpen}
                    data-cursor={isOpen ? "CLOSE" : "EXPAND"}
                    className="group relative z-10 flex w-full items-center justify-between gap-4 px-6 py-6 text-left sm:px-8 sm:py-7"
                  >
                    <div className="flex items-baseline gap-5">
                      <span
                        className={`font-mono text-xs transition-all ${
                          isOpen
                            ? "text-studio-accent drop-shadow-[0_0_8px_rgba(255,77,0,0.75)]"
                            : "text-studio-muted group-hover:text-studio-accent"
                        }`}
                      >
                        {cap.index}
                      </span>
                      <div>
                        <h3 className="font-display text-2xl font-semibold tracking-tight text-studio-paper transition-colors group-hover:text-studio-accent sm:text-3xl">
                          {cap.title}
                        </h3>
                        <p className="mt-1 font-mono text-[11px] uppercase tracking-[0.16em] text-studio-muted">
                          {cap.tagline}
                        </p>
                      </div>
                    </div>

                    <span
                      className={`inline-flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full border transition-all duration-300 ${
                        isOpen
                          ? "rotate-45 border-studio-accent bg-studio-accent text-white shadow-[0_0_18px_rgba(255,77,0,0.4)]"
                          : "border-white/15 bg-[#0E0E12] text-studio-paper group-hover:border-studio-accent"
                      }`}
                    >
                      <Plus className="h-4 w-4" />
                    </span>
                  </button>

                  <AnimatePresence initial={false}>
                    {isOpen ? (
                      <motion.div
                        key="content"
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                        className="relative z-10 overflow-hidden"
                      >
                        <div className="border-t border-white/[0.07] px-6 pb-8 pt-6 sm:px-8 sm:pl-[4.75rem]">
                          <p className="text-sm leading-7 text-[#F2F1EC]/75 sm:text-base">
                            {cap.description}
                          </p>

                          <ul className="mt-5 space-y-2.5">
                            {cap.deliverables.map((item) => (
                              <li
                                key={item}
                                className="flex items-center gap-3 text-sm text-[#F2F1EC]/90"
                              >
                                <span className="h-1.5 w-1.5 flex-shrink-0 rounded-full bg-studio-accent shadow-[0_0_8px_rgba(255,77,0,0.75)]" />
                                <span>{item}</span>
                              </li>
                            ))}
                          </ul>

                          <div className="mt-6 flex flex-wrap gap-2">
                            {cap.stack.map((tech) => (
                              <span
                                key={tech}
                                className="rounded-full border border-white/10 bg-[#0E0E12] px-3 py-1 font-mono text-[11px] text-[#F2F1EC]/85"
                              >
                                {tech}
                              </span>
                            ))}
                          </div>
                        </div>
                      </motion.div>
                    ) : null}
                  </AnimatePresence>
                </SpotlightCard>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
