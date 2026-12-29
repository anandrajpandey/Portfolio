"use client";

import { useState } from "react";
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useSpring,
} from "framer-motion";
import { ArrowUpRight, ExternalLink, Github, LayoutGrid, List } from "lucide-react";
import {
  projects as defaultProjects,
  type ProjectCaseStudy,
} from "@/lib/data/projects";
import { ParticleTitle } from "@/components/motion/particle-title";
import { SpotlightCard } from "@/components/motion/spotlight-card";
import { ArchitectureDiagram } from "@/components/projects/architecture-diagram";
import { CaseStudyDrawer } from "@/components/projects/case-study-drawer";

interface WorkShowcaseProps {
  projectsData?: ProjectCaseStudy[];
}

export function WorkShowcase({
  projectsData = defaultProjects,
}: WorkShowcaseProps) {
  const projects = projectsData;
  const [viewMode, setViewMode] = useState<"index" | "grid">("index");
  const [hoveredProject, setHoveredProject] = useState<ProjectCaseStudy | null>(
    null,
  );
  const [selectedProject, setSelectedProject] =
    useState<ProjectCaseStudy | null>(null);

  // Floating cursor-following architectural preview card physics
  const rawX = useMotionValue(-400);
  const rawY = useMotionValue(-400);
  const previewX = useSpring(rawX, { stiffness: 180, damping: 24, mass: 0.45 });
  const previewY = useSpring(rawY, { stiffness: 180, damping: 24, mass: 0.45 });

  const handleRowPointerMove = (event: React.MouseEvent<HTMLDivElement>) => {
    const cardW = 370;
    const clampedX = Math.min(
      window.innerWidth - cardW - 24,
      event.clientX + 28,
    );
    const clampedY = Math.max(
      84,
      Math.min(window.innerHeight - 280, event.clientY - 125),
    );
    rawX.set(clampedX);
    rawY.set(clampedY);
  };

  return (
    <section
      id="work"
      aria-labelledby="work-heading"
      className="relative z-10 scroll-mt-16 py-24 text-studio-paper sm:py-32"
    >
      <div className="studio-container">
        {/* Editorial Section Header */}
        <div className="flex flex-col justify-between gap-8 border-b border-white/10 pb-10 lg:flex-row lg:items-end">
          <div>
            <span className="eyebrow-pill">
              <span className="h-1.5 w-1.5 rounded-full bg-studio-accent" />
              01 / Selected Work
            </span>
            <ParticleTitle
              id="work-heading"
              className="mt-6 font-display text-4xl font-semibold leading-[0.98] tracking-[-0.04em] text-studio-paper sm:text-6xl lg:text-7xl"
              lines={[
                [
                  { text: "ENGINEERED " },
                  { text: "builds", italic: true, accent: true },
                ],
                [{ text: "& CASE STUDIES." }],
              ]}
            />
          </div>

          <div className="flex flex-col items-start gap-5 lg:items-end">
            <p className="max-w-md text-sm leading-relaxed text-[#F2F1EC]/70 sm:text-base lg:text-right">
              Five verified production-minded systems spanning AWS serverless
              media, event-driven uptime monitoring, AI CI/CD orchestration,
              network security ML, and Ethereum smart contracts.
            </p>

            {/* Recessed Obsidian Segmented View Toggle with #FF4D00 Active Pill */}
            <div
              role="group"
              aria-label="Project layout mode"
              className="inline-flex rounded-full border border-white/10 bg-[#0E0E12] p-1"
            >
              {[
                { id: "index" as const, label: "Index", icon: List },
                { id: "grid" as const, label: "Gallery", icon: LayoutGrid },
              ].map((tab) => {
                const Icon = tab.icon;
                const active = viewMode === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => {
                      setViewMode(tab.id);
                      setHoveredProject(null);
                    }}
                    className={`relative inline-flex items-center gap-2 rounded-full px-4 py-1.5 font-mono text-[11px] uppercase tracking-[0.16em] transition-colors ${
                      active
                        ? "text-white"
                        : "text-studio-muted hover:text-studio-paper"
                    }`}
                  >
                    {active ? (
                      <motion.span
                        layoutId="work-view-pill"
                        transition={{
                          type: "spring",
                          stiffness: 360,
                          damping: 30,
                        }}
                        className="absolute inset-0 rounded-full bg-studio-accent shadow-[0_0_20px_rgba(255,77,0,0.35)]"
                      />
                    ) : null}
                    <Icon className="relative z-10 h-3.5 w-3.5" />
                    <span className="relative z-10">{tab.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* INDEX MODE — Atmospheric Obsidian Rows with Warm Amber Hover Wash & Floating Preview */}
        {viewMode === "index" ? (
          <div
            onMouseMove={handleRowPointerMove}
            onMouseLeave={() => setHoveredProject(null)}
            className="relative divide-y divide-white/10 border-b border-white/10"
          >
            {projects.map((project, idx) => {
              const indexStr = String(idx + 1).padStart(2, "0");

              return (
                <motion.article
                  key={project.slug}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.12 }}
                  transition={{
                    duration: 0.65,
                    delay: idx * 0.05,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                  onMouseEnter={() => setHoveredProject(project)}
                  onClick={() => setSelectedProject(project)}
                  data-cursor="VIEW CASE"
                  className="group relative cursor-pointer overflow-hidden py-8 transition-colors duration-500 sm:py-10"
                >
                  {/* Warm Amber-to-Obsidian Atmospheric Hover Wash */}
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-[linear-gradient(90deg,rgba(255,77,0,0.12)_0%,rgba(17,17,21,0.88)_36%,rgba(17,17,21,0.45)_100%)] opacity-0 transition-opacity duration-500 ease-expo group-hover:opacity-100"
                  />

                  {/* Left Luminous #FF4D00 Vertical Indicator Bar */}
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-y-0 left-0 w-[3px] origin-center scale-y-0 bg-studio-accent shadow-[0_0_16px_rgba(255,77,0,0.8)] transition-transform duration-500 ease-expo group-hover:scale-y-100"
                  />

                  <div className="relative z-10 grid items-center gap-5 px-3 sm:px-6 lg:grid-cols-12">
                    {/* Index */}
                    <div className="flex items-center gap-4 lg:col-span-1">
                      <span className="font-mono text-sm font-medium text-studio-muted transition-colors duration-300 group-hover:text-studio-accent">
                        {indexStr}
                      </span>
                    </div>

                    {/* Title & Summary */}
                    <div className="lg:col-span-6">
                      <div className="flex flex-wrap items-center gap-3">
                        <h3 className="font-display text-2xl font-semibold tracking-[-0.03em] text-studio-paper transition-transform duration-300 ease-expo group-hover:translate-x-2 group-hover:text-white sm:text-4xl">
                          {project.title}
                        </h3>
                        {project.highlightBadge ? (
                          <span className="rounded-full border border-studio-accent/40 bg-studio-accent/10 px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.16em] text-studio-amber">
                            {project.highlightBadge}
                          </span>
                        ) : null}
                      </div>
                      <p className="mt-2.5 max-w-xl text-sm leading-relaxed text-[#F2F1EC]/65 transition-all duration-300 ease-expo group-hover:translate-x-2 group-hover:text-[#F2F1EC]/85">
                        {project.summary}
                      </p>
                    </div>

                    {/* Category & Compact Dark Stack Pills */}
                    <div className="flex flex-col gap-2.5 lg:col-span-3">
                      <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-studio-muted transition-colors group-hover:text-studio-amber">
                        {project.category}
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {project.stack.slice(0, 4).map((tech) => (
                          <span
                            key={tech}
                            className="rounded-full border border-white/10 bg-[#0E0E12] px-2.5 py-0.5 font-mono text-[10px] text-[#F2F1EC]/80 transition-colors group-hover:border-studio-accent/35 group-hover:text-studio-paper"
                          >
                            {tech}
                          </span>
                        ))}
                      </div>
                    </div>

                    {/* Actions */}
                    <div
                      className="flex items-center justify-between gap-3 lg:col-span-2 lg:justify-end"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <div className="flex items-center gap-2">
                        <a
                          href={project.github}
                          target="_blank"
                          rel="noreferrer"
                          aria-label={`${project.title} GitHub`}
                          data-cursor="CODE ↗"
                          className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-[#0E0E12] text-studio-paper/80 transition-colors hover:border-studio-accent hover:bg-studio-accent hover:text-white"
                        >
                          <Github className="h-4 w-4" />
                        </a>
                        {project.live ? (
                          <a
                            href={project.live}
                            target="_blank"
                            rel="noreferrer"
                            aria-label={`${project.title} live demo`}
                            data-cursor="LIVE ↗"
                            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-studio-accent/50 bg-studio-accent/15 text-studio-accent transition-colors hover:bg-studio-accent hover:text-white"
                          >
                            <ExternalLink className="h-4 w-4" />
                          </a>
                        ) : null}
                      </div>

                      <button
                        type="button"
                        onClick={() => setSelectedProject(project)}
                        aria-label={`Open case study for ${project.title}`}
                        className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/15 bg-[#0E0E12] text-studio-paper transition-all duration-300 group-hover:rotate-45 group-hover:border-studio-accent group-hover:bg-studio-accent group-hover:text-white"
                      >
                        <ArrowUpRight className="h-5 w-5" />
                      </button>
                    </div>
                  </div>
                </motion.article>
              );
            })}

            {/* Floating Spring-Tracked Obsidian Glass Architecture Preview Card */}
            <AnimatePresence>
              {hoveredProject ? (
                <motion.div
                  key="floating-preview"
                  initial={{ opacity: 0, scale: 0.92 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.92 }}
                  transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
                  style={{ x: previewX, y: previewY }}
                  aria-hidden="true"
                  className="pointer-events-none fixed left-0 top-0 z-50 hidden w-[370px] overflow-hidden rounded-2xl border border-studio-accent/35 bg-[#0E0E12]/95 shadow-[0_28px_80px_rgba(0,0,0,0.78),0_0_32px_rgba(255,77,0,0.12)] backdrop-blur-xl xl:block"
                >
                  <div className="flex items-center justify-between border-b border-white/10 px-4 py-2.5 font-mono text-[10px] uppercase tracking-[0.18em] text-[#F2F1EC]/75">
                    <span className="text-studio-accent">
                      {hoveredProject.issueNumber}
                    </span>
                    <span>ARCHITECTURE PREVIEW</span>
                  </div>
                  <ArchitectureDiagram
                    nodes={hoveredProject.architectureNodes}
                    edges={hoveredProject.architectureEdges}
                    title={`preview-${hoveredProject.slug}`}
                    compact
                  />
                  <div className="flex items-center justify-between border-t border-white/10 bg-[#111115] px-4 py-2.5 font-mono text-[10px] text-[#F2F1EC]/70">
                    <span>CLICK FOR FULL CASE STUDY</span>
                    <span className="text-studio-accent">→</span>
                  </div>
                </motion.div>
              ) : null}
            </AnimatePresence>
          </div>
        ) : (
          /* GALLERY MODE — Elevated Smoked-Obsidian Spotlight Cards */
          <div className="mt-10 grid gap-7 md:grid-cols-2">
            {projects.map((project, idx) => (
              <motion.div
                key={project.slug}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.12 }}
                transition={{
                  duration: 0.6,
                  delay: idx * 0.05,
                  ease: [0.16, 1, 0.3, 1],
                }}
                className={idx === 0 ? "md:col-span-2" : ""}
              >
                <SpotlightCard
                  as="article"
                  onClick={() => setSelectedProject(project)}
                  data-cursor="VIEW CASE"
                  className="group flex h-full cursor-pointer flex-col justify-between overflow-hidden rounded-3xl hover:-translate-y-1"
                >
                  <div className="overflow-hidden border-b border-white/[0.08] bg-[#0A0A0B]/90">
                    <div className="flex items-center justify-between border-b border-white/[0.08] px-5 py-3 font-mono text-[10px] uppercase tracking-[0.18em] text-studio-muted">
                      <span className="text-studio-accent">
                        {project.issueNumber} // {project.category}
                      </span>
                      {project.highlightBadge ? (
                        <span className="rounded-full border border-studio-accent/35 bg-studio-accent/10 px-2.5 py-0.5 text-studio-amber">
                          {project.highlightBadge}
                        </span>
                      ) : null}
                    </div>
                    <div className="p-4 transition-transform duration-500 ease-expo group-hover:scale-[1.015]">
                      <ArchitectureDiagram
                        nodes={project.architectureNodes}
                        edges={project.architectureEdges}
                        title={`grid-${project.slug}`}
                        compact={idx !== 0}
                      />
                    </div>
                  </div>

                  <div className="relative z-10 flex flex-1 flex-col justify-between p-6 sm:p-8">
                    <div>
                      <h3 className="font-display text-2xl font-semibold tracking-tight text-studio-paper transition-colors group-hover:text-studio-accent sm:text-3xl">
                        {project.title}
                      </h3>
                      <p className="mt-2.5 text-sm leading-relaxed text-[#F2F1EC]/70 sm:text-base">
                        {project.summary}
                      </p>
                    </div>

                    <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-white/[0.08] pt-5">
                      <div className="flex flex-wrap gap-1.5">
                        {project.stack.slice(0, 5).map((tech) => (
                          <span
                            key={tech}
                            className="rounded-full border border-white/10 bg-[#0E0E12] px-2.5 py-1 font-mono text-[10px] text-[#F2F1EC]/85"
                          >
                            {tech}
                          </span>
                        ))}
                      </div>

                      <span className="inline-flex items-center gap-1.5 font-mono text-xs font-semibold uppercase tracking-[0.14em] text-studio-paper transition-colors group-hover:text-studio-accent">
                        Case Study
                        <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                      </span>
                    </div>
                  </div>
                </SpotlightCard>
              </motion.div>
            ))}
          </div>
        )}
      </div>

      <CaseStudyDrawer
        project={selectedProject}
        onClose={() => setSelectedProject(null)}
      />
    </section>
  );
}
