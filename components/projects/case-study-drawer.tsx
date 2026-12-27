"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, ExternalLink, Github, X } from "lucide-react";
import type { ProjectCaseStudy } from "@/lib/data/projects";
import { ArchitectureDiagram } from "@/components/projects/architecture-diagram";

interface CaseStudyDrawerProps {
  project: ProjectCaseStudy | null;
  onClose: () => void;
}

export function CaseStudyDrawer({ project, onClose }: CaseStudyDrawerProps) {
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (!project) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeButtonRef.current?.focus();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [project, onClose]);

  return (
    <AnimatePresence>
      {project ? (
        <motion.div
          key="case-study-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="case-study-title"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3 }}
          onClick={onClose}
          className="fixed inset-0 z-[100] flex justify-end bg-[#0A0A0B]/80 backdrop-blur-md"
        >
          <motion.div
            key={project.slug}
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="relative flex h-full w-full max-w-3xl flex-col overflow-y-auto border-l border-white/10 bg-[#0A0A0B] text-studio-paper shadow-[0_0_80px_rgba(0,0,0,0.9)]"
          >
            {/* Sticky Header */}
            <div className="sticky top-0 z-10 flex items-center justify-between gap-4 border-b border-white/10 bg-[#0A0A0B]/90 px-6 py-4 backdrop-blur-md sm:px-8">
              <div className="flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.18em]">
                <span className="rounded-full border border-studio-accent/35 bg-studio-accent/15 px-2.5 py-0.5 text-studio-accent">
                  {project.issueNumber}
                </span>
                <span className="text-studio-muted">{project.category}</span>
              </div>

              <div className="flex items-center gap-2.5">
                <Link
                  href={`/projects/${project.slug}`}
                  data-cursor="OPEN ↗"
                  className="hidden items-center gap-1.5 rounded-full border border-white/15 bg-[#0E0E12] px-3.5 py-1.5 font-mono text-[10px] uppercase tracking-[0.16em] text-studio-paper transition-colors hover:border-studio-accent hover:text-studio-accent sm:inline-flex"
                >
                  Full Page
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
                <button
                  ref={closeButtonRef}
                  type="button"
                  onClick={onClose}
                  aria-label="Close case study"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-[#111115] text-studio-paper transition-colors hover:border-studio-accent hover:bg-studio-accent hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Body */}
            <div className="space-y-9 p-6 sm:p-10">
              <div className="border-b border-white/10 pb-8">
                {project.highlightBadge ? (
                  <span className="mb-4 inline-flex items-center gap-2 rounded-full border border-studio-accent/40 bg-studio-accent/10 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.2em] text-studio-amber">
                    <span className="h-1.5 w-1.5 rounded-full bg-studio-accent" />
                    {project.highlightBadge}
                  </span>
                ) : null}

                <h2
                  id="case-study-title"
                  className="font-display text-3xl font-semibold tracking-tight text-studio-paper sm:text-4xl"
                >
                  {project.title}
                </h2>
                <p className="mt-2 font-serif text-xl italic text-[#F2F1EC]/70">
                  {project.subtitle}
                </p>

                <div className="mt-6 flex flex-wrap items-center gap-3">
                  <a
                    href={project.github}
                    target="_blank"
                    rel="noreferrer"
                    data-cursor="OPEN ↗"
                    className="inline-flex items-center gap-2 rounded-full bg-studio-paper px-5 py-2.5 font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-[#0A0A0B] transition-colors hover:bg-studio-accent hover:text-white"
                  >
                    <Github className="h-3.5 w-3.5" />
                    GitHub Repository
                  </a>
                  {project.live ? (
                    <a
                      href={project.live}
                      target="_blank"
                      rel="noreferrer"
                      data-cursor="LIVE ↗"
                      className="inline-flex items-center gap-2 rounded-full border border-studio-accent/60 bg-studio-accent/15 px-5 py-2.5 font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-studio-amber transition-colors hover:bg-studio-accent hover:text-white"
                    >
                      <ExternalLink className="h-3.5 w-3.5" />
                      Live Deployment
                    </a>
                  ) : null}
                </div>
              </div>

              <section className="space-y-3">
                <h3 className="font-mono text-[11px] uppercase tracking-[0.2em] text-studio-accent">
                  01 / Problem
                </h3>
                <p className="text-sm leading-7 text-[#F2F1EC]/80 sm:text-base">
                  {project.problem}
                </p>
              </section>

              <section className="space-y-3 border-t border-white/[0.08] pt-7">
                <h3 className="font-mono text-[11px] uppercase tracking-[0.2em] text-studio-accent">
                  02 / Technical Approach
                </h3>
                <p className="text-sm leading-7 text-[#F2F1EC]/80 sm:text-base">
                  {project.approach}
                </p>
              </section>

              <section className="space-y-4 border-t border-white/[0.08] pt-7">
                <h3 className="font-mono text-[11px] uppercase tracking-[0.2em] text-studio-accent">
                  03 / System Architecture
                </h3>
                <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#111115]">
                  <div className="flex items-center justify-between border-b border-white/[0.08] px-4 py-2.5 font-mono text-[10px] uppercase tracking-[0.18em] text-studio-muted">
                    <span>TOPOLOGY BLUEPRINT</span>
                    <span>{project.issueNumber}</span>
                  </div>
                  <ArchitectureDiagram
                    nodes={project.architectureNodes}
                    edges={project.architectureEdges}
                    title={`${project.title} drawer`}
                  />
                </div>
                <p className="text-sm leading-7 text-[#F2F1EC]/70 sm:text-[15px]">
                  {project.architectureSummary}
                </p>
              </section>

              <section className="space-y-3 border-t border-white/[0.08] pt-7">
                <h3 className="font-mono text-[11px] uppercase tracking-[0.2em] text-studio-accent">
                  04 / Engineering Challenges
                </h3>
                <ul className="space-y-3">
                  {project.challenges.map((challenge) => (
                    <li
                      key={challenge}
                      className="flex gap-3 text-sm leading-7 text-[#F2F1EC]/80"
                    >
                      <span className="mt-2.5 h-1.5 w-1.5 flex-shrink-0 rounded-full bg-studio-accent" />
                      <span>{challenge}</span>
                    </li>
                  ))}
                </ul>
              </section>

              <section className="space-y-3 border-t border-white/[0.08] pt-7">
                <h3 className="font-mono text-[11px] uppercase tracking-[0.2em] text-studio-accent">
                  05 / Outcome
                </h3>
                <p className="rounded-2xl border border-studio-accent/30 bg-studio-accent/[0.07] p-5 text-sm leading-7 text-studio-paper sm:text-base">
                  {project.outcome}
                </p>
              </section>

              <section className="space-y-3 border-t border-white/[0.08] pt-7">
                <h3 className="font-mono text-[11px] uppercase tracking-[0.2em] text-studio-accent">
                  06 / Technology Stack
                </h3>
                <div className="flex flex-wrap gap-2">
                  {project.stack.map((tech) => (
                    <span
                      key={tech}
                      className="rounded-full border border-white/10 bg-[#0E0E12] px-3.5 py-1.5 font-mono text-xs text-[#F2F1EC]/90"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </section>
            </div>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
