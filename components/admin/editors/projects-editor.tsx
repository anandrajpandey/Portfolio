"use client";

import { useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  ChevronDown,
  ChevronUp,
  Plus,
  Trash2,
} from "lucide-react";
import type {
  ArchitectureEdge,
  ArchitectureNode,
  ProjectCaseStudy,
} from "@/lib/data/projects";
import { ArchitectureDiagram } from "@/components/projects/architecture-diagram";
import {
  Field,
  SectionCard,
  StringListEditor,
  TagListEditor,
  TextArea,
  TextInput,
  inputClassName,
} from "@/components/admin/admin-ui";

interface ProjectsEditorProps {
  projects: ProjectCaseStudy[];
  onChange: (projects: ProjectCaseStudy[]) => void;
}

function slugify(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function reindex(list: ProjectCaseStudy[]): ProjectCaseStudy[] {
  return list.map((p, idx) => ({
    ...p,
    issueNumber: `CASE ${String(idx + 1).padStart(2, "0")}`,
  }));
}

export function ProjectsEditor({ projects, onChange }: ProjectsEditorProps) {
  const [expandedIdx, setExpandedIdx] = useState<number>(0);

  const updateProject = (
    idx: number,
    updater: (project: ProjectCaseStudy) => ProjectCaseStudy,
  ) => {
    onChange(projects.map((p, i) => (i === idx ? updater(p) : p)));
  };

  const moveProject = (from: number, to: number) => {
    if (to < 0 || to >= projects.length) return;
    const copy = [...projects];
    const [removed] = copy.splice(from, 1);
    copy.splice(to, 0, removed);
    onChange(reindex(copy));
    setExpandedIdx(to);
  };

  const addProject = () => {
    const num = projects.length + 1;
    const next: ProjectCaseStudy = {
      slug: `new-project-${Date.now()}`,
      issueNumber: `CASE ${String(num).padStart(2, "0")}`,
      title: "New Engineering Case Study",
      subtitle: "System Architecture & Outcome",
      category: "CLOUD / BACKEND",
      summary: "Concise overview of what this system does and why it matters.",
      highlightBadge: "",
      problem: "Describe the core engineering problem.",
      approach: "Explain your technical design and architecture choices.",
      architectureSummary: "Summarize data flow across system components.",
      architectureNodes: [
        { id: "client", label: "Client", sublabel: "Web / API", x: 18, y: 50 },
        {
          id: "service",
          label: "Core Service",
          sublabel: "Compute",
          x: 50,
          y: 50,
          accent: true,
        },
        { id: "db", label: "Database", sublabel: "Storage", x: 82, y: 50 },
      ],
      architectureEdges: [
        { from: "client", to: "service" },
        { from: "service", to: "db" },
      ],
      challenges: ["Key engineering challenge and how you resolved it."],
      outcome: "Quantifiable or tangible project result.",
      stack: ["TypeScript", "AWS"],
      github: "https://github.com/anandrajpandey",
      featured: false,
    };
    const updated = reindex([...projects, next]);
    onChange(updated);
    setExpandedIdx(updated.length - 1);
  };

  return (
    <SectionCard
      title="Projects & Case Studies"
      description="Edits the Work Showcase index, gallery cards, slide-over Case Study drawer, and /projects/[slug] pages — including live interactive architecture diagrams."
      actions={
        <button
          type="button"
          onClick={addProject}
          className="inline-flex items-center gap-1.5 rounded-full bg-studio-accent px-4 py-2 font-mono text-xs font-semibold uppercase tracking-[0.14em] text-white transition-opacity hover:opacity-90"
        >
          <Plus className="h-3.5 w-3.5" />
          Add Project
        </button>
      }
    >
      <div className="space-y-4">
        {projects.map((project, idx) => {
          const isOpen = expandedIdx === idx;
          return (
            <div
              key={`${project.slug}-${idx}`}
              className="overflow-hidden rounded-2xl border border-white/10 bg-[#0A0A0B]/90"
            >
              {/* Accordion Header */}
              <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4">
                <button
                  type="button"
                  onClick={() => setExpandedIdx(isOpen ? -1 : idx)}
                  className="flex flex-1 items-center gap-3 text-left"
                >
                  <span className="rounded-full border border-studio-accent/35 bg-studio-accent/15 px-2.5 py-0.5 font-mono text-[10px] uppercase text-studio-accent">
                    {project.issueNumber}
                  </span>
                  <div>
                    <p className="font-display text-lg font-semibold text-studio-paper">
                      {project.title || "Untitled Project"}
                    </p>
                    <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-studio-muted">
                      {project.category} · /projects/{project.slug}
                    </p>
                  </div>
                </button>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => moveProject(idx, idx - 1)}
                    disabled={idx === 0}
                    aria-label="Move project up"
                    className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 bg-[#111115] text-studio-muted hover:text-studio-paper disabled:opacity-30"
                  >
                    <ArrowUp className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => moveProject(idx, idx + 1)}
                    disabled={idx === projects.length - 1}
                    aria-label="Move project down"
                    className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 bg-[#111115] text-studio-muted hover:text-studio-paper disabled:opacity-30"
                  >
                    <ArrowDown className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const next = reindex(
                        projects.filter((_, i) => i !== idx),
                      );
                      onChange(next);
                      setExpandedIdx(Math.max(0, idx - 1));
                    }}
                    disabled={projects.length <= 1}
                    aria-label="Delete project"
                    className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 bg-[#111115] text-studio-muted hover:border-red-500/50 hover:text-red-400 disabled:opacity-30"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setExpandedIdx(isOpen ? -1 : idx)}
                    aria-label={isOpen ? "Collapse project" : "Expand project"}
                    className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 bg-[#111115] text-studio-paper hover:border-studio-accent"
                  >
                    {isOpen ? (
                      <ChevronUp className="h-4 w-4" />
                    ) : (
                      <ChevronDown className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </div>

              {isOpen ? (
                <div className="space-y-5 border-t border-white/[0.08] p-5">
                  <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    <Field label="Project Title">
                      <TextInput
                        value={project.title}
                        onChange={(v) =>
                          updateProject(idx, (p) => ({ ...p, title: v }))
                        }
                      />
                    </Field>
                    <Field label="URL Slug" hint="/projects/<slug>">
                      <div className="flex gap-2">
                        <TextInput
                          value={project.slug}
                          onChange={(v) =>
                            updateProject(idx, (p) => ({
                              ...p,
                              slug: slugify(v) || v,
                            }))
                          }
                        />
                        <button
                          type="button"
                          onClick={() =>
                            updateProject(idx, (p) => ({
                              ...p,
                              slug: slugify(p.title) || p.slug,
                            }))
                          }
                          className="rounded-xl border border-white/10 bg-[#111115] px-3 font-mono text-[10px] uppercase text-studio-muted hover:border-studio-accent hover:text-studio-paper"
                        >
                          Auto
                        </button>
                      </div>
                    </Field>
                    <Field label="Category">
                      <TextInput
                        value={project.category}
                        onChange={(v) =>
                          updateProject(idx, (p) => ({ ...p, category: v }))
                        }
                      />
                    </Field>
                    <Field label="Subtitle">
                      <TextInput
                        value={project.subtitle}
                        onChange={(v) =>
                          updateProject(idx, (p) => ({ ...p, subtitle: v }))
                        }
                      />
                    </Field>
                    <Field label="Highlight Badge (Optional)">
                      <TextInput
                        value={project.highlightBadge ?? ""}
                        onChange={(v) =>
                          updateProject(idx, (p) => ({
                            ...p,
                            highlightBadge: v || undefined,
                          }))
                        }
                        placeholder="e.g. LIVE DEPLOYMENT"
                      />
                    </Field>
                    <Field label="GitHub Repository URL">
                      <TextInput
                        type="url"
                        value={project.github}
                        onChange={(v) =>
                          updateProject(idx, (p) => ({ ...p, github: v }))
                        }
                      />
                    </Field>
                    <Field label="Live Deployment URL (Optional)">
                      <TextInput
                        type="url"
                        value={project.live ?? ""}
                        onChange={(v) =>
                          updateProject(idx, (p) => ({
                            ...p,
                            live: v || undefined,
                          }))
                        }
                        placeholder="https://..."
                      />
                    </Field>
                  </div>

                  <Field label="Card Summary">
                    <TextArea
                      rows={2}
                      value={project.summary}
                      onChange={(v) =>
                        updateProject(idx, (p) => ({ ...p, summary: v }))
                      }
                    />
                  </Field>

                  <div className="grid gap-4 lg:grid-cols-2">
                    <Field label="01 / Problem">
                      <TextArea
                        rows={4}
                        value={project.problem}
                        onChange={(v) =>
                          updateProject(idx, (p) => ({ ...p, problem: v }))
                        }
                      />
                    </Field>
                    <Field label="02 / Technical Approach">
                      <TextArea
                        rows={4}
                        value={project.approach}
                        onChange={(v) =>
                          updateProject(idx, (p) => ({ ...p, approach: v }))
                        }
                      />
                    </Field>
                  </div>

                  <Field label="03 / Architecture Summary">
                    <TextArea
                      rows={3}
                      value={project.architectureSummary}
                      onChange={(v) =>
                        updateProject(idx, (p) => ({
                          ...p,
                          architectureSummary: v,
                        }))
                      }
                    />
                  </Field>

                  <StringListEditor
                    label="04 / Engineering Challenges"
                    items={project.challenges}
                    onChange={(challenges) =>
                      updateProject(idx, (p) => ({ ...p, challenges }))
                    }
                  />

                  <Field label="05 / Outcome">
                    <TextArea
                      rows={2}
                      value={project.outcome}
                      onChange={(v) =>
                        updateProject(idx, (p) => ({ ...p, outcome: v }))
                      }
                    />
                  </Field>

                  <TagListEditor
                    label="06 / Technology Stack"
                    items={project.stack}
                    onChange={(stack) =>
                      updateProject(idx, (p) => ({ ...p, stack }))
                    }
                  />

                  {/* Live Interactive Architecture Diagram Editor */}
                  <div className="space-y-4 rounded-2xl border border-white/10 bg-[#111115] p-4">
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-studio-accent">
                        Architecture Diagram Blueprint (Live Preview)
                      </span>
                    </div>

                    <div className="overflow-hidden rounded-xl border border-white/10">
                      <ArchitectureDiagram
                        nodes={project.architectureNodes}
                        edges={project.architectureEdges}
                        title={`admin-preview-${project.slug}-${idx}`}
                      />
                    </div>

                    {/* Nodes */}
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-studio-muted">
                          Nodes (X / Y are 0–100 percentages)
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            updateProject(idx, (p) => ({
                              ...p,
                              architectureNodes: [
                                ...p.architectureNodes,
                                {
                                  id: `n${p.architectureNodes.length + 1}`,
                                  label: "Node",
                                  sublabel: "Detail",
                                  x: 50,
                                  y: 50,
                                },
                              ],
                            }))
                          }
                          className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-[#0A0A0B] px-3 py-1 font-mono text-[10px] uppercase text-studio-paper hover:border-studio-accent"
                        >
                          <Plus className="h-3 w-3" />
                          Add Node
                        </button>
                      </div>

                      {project.architectureNodes.map(
                        (node: ArchitectureNode, nIdx: number) => (
                          <div
                            key={nIdx}
                            className="grid items-center gap-2 sm:grid-cols-[80px_1fr_1fr_68px_68px_auto_auto]"
                          >
                            <input
                              type="text"
                              value={node.id}
                              placeholder="id"
                              onChange={(e) =>
                                updateProject(idx, (p) => ({
                                  ...p,
                                  architectureNodes: p.architectureNodes.map(
                                    (n, i) =>
                                      i === nIdx
                                        ? { ...n, id: e.target.value }
                                        : n,
                                  ),
                                }))
                              }
                              className={inputClassName}
                            />
                            <input
                              type="text"
                              value={node.label}
                              placeholder="Label"
                              onChange={(e) =>
                                updateProject(idx, (p) => ({
                                  ...p,
                                  architectureNodes: p.architectureNodes.map(
                                    (n, i) =>
                                      i === nIdx
                                        ? { ...n, label: e.target.value }
                                        : n,
                                  ),
                                }))
                              }
                              className={inputClassName}
                            />
                            <input
                              type="text"
                              value={node.sublabel}
                              placeholder="Sublabel"
                              onChange={(e) =>
                                updateProject(idx, (p) => ({
                                  ...p,
                                  architectureNodes: p.architectureNodes.map(
                                    (n, i) =>
                                      i === nIdx
                                        ? { ...n, sublabel: e.target.value }
                                        : n,
                                  ),
                                }))
                              }
                              className={inputClassName}
                            />
                            <input
                              type="number"
                              min={5}
                              max={95}
                              value={node.x}
                              onChange={(e) =>
                                updateProject(idx, (p) => ({
                                  ...p,
                                  architectureNodes: p.architectureNodes.map(
                                    (n, i) =>
                                      i === nIdx
                                        ? {
                                            ...n,
                                            x: Number(e.target.value) || 0,
                                          }
                                        : n,
                                  ),
                                }))
                              }
                              className={inputClassName}
                              title="X position (0-100)"
                            />
                            <input
                              type="number"
                              min={5}
                              max={95}
                              value={node.y}
                              onChange={(e) =>
                                updateProject(idx, (p) => ({
                                  ...p,
                                  architectureNodes: p.architectureNodes.map(
                                    (n, i) =>
                                      i === nIdx
                                        ? {
                                            ...n,
                                            y: Number(e.target.value) || 0,
                                          }
                                        : n,
                                  ),
                                }))
                              }
                              className={inputClassName}
                              title="Y position (0-100)"
                            />
                            <label className="inline-flex cursor-pointer items-center gap-1.5 px-1 font-mono text-[10px] uppercase text-studio-muted">
                              <input
                                type="checkbox"
                                checked={Boolean(node.accent)}
                                onChange={(e) =>
                                  updateProject(idx, (p) => ({
                                    ...p,
                                    architectureNodes: p.architectureNodes.map(
                                      (n, i) =>
                                        i === nIdx
                                          ? { ...n, accent: e.target.checked }
                                          : n,
                                    ),
                                  }))
                                }
                                className="accent-studio-accent"
                              />
                              Accent
                            </label>
                            <button
                              type="button"
                              onClick={() =>
                                updateProject(idx, (p) => ({
                                  ...p,
                                  architectureNodes: p.architectureNodes.filter(
                                    (_, i) => i !== nIdx,
                                  ),
                                }))
                              }
                              aria-label="Remove node"
                              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 bg-[#0A0A0B] text-studio-muted hover:text-red-400"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        ),
                      )}
                    </div>

                    {/* Edges */}
                    <div className="space-y-2 border-t border-white/[0.06] pt-3">
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-studio-muted">
                          Connections (From Node ID → To Node ID)
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            updateProject(idx, (p) => ({
                              ...p,
                              architectureEdges: [
                                ...p.architectureEdges,
                                {
                                  from: p.architectureNodes[0]?.id ?? "",
                                  to: p.architectureNodes[1]?.id ?? "",
                                },
                              ],
                            }))
                          }
                          className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-[#0A0A0B] px-3 py-1 font-mono text-[10px] uppercase text-studio-paper hover:border-studio-accent"
                        >
                          <Plus className="h-3 w-3" />
                          Add Edge
                        </button>
                      </div>

                      <div className="grid gap-2 sm:grid-cols-2">
                        {project.architectureEdges.map(
                          (edge: ArchitectureEdge, eIdx: number) => (
                            <div
                              key={eIdx}
                              className="flex items-center gap-2 rounded-xl border border-white/[0.07] bg-[#0A0A0B] p-2"
                            >
                              <input
                                type="text"
                                value={edge.from}
                                placeholder="from id"
                                onChange={(e) =>
                                  updateProject(idx, (p) => ({
                                    ...p,
                                    architectureEdges: p.architectureEdges.map(
                                      (ed, i) =>
                                        i === eIdx
                                          ? { ...ed, from: e.target.value }
                                          : ed,
                                    ),
                                  }))
                                }
                                className={inputClassName}
                              />
                              <span className="font-mono text-xs text-studio-accent">
                                →
                              </span>
                              <input
                                type="text"
                                value={edge.to}
                                placeholder="to id"
                                onChange={(e) =>
                                  updateProject(idx, (p) => ({
                                    ...p,
                                    architectureEdges: p.architectureEdges.map(
                                      (ed, i) =>
                                        i === eIdx
                                          ? { ...ed, to: e.target.value }
                                          : ed,
                                    ),
                                  }))
                                }
                                className={inputClassName}
                              />
                              <button
                                type="button"
                                onClick={() =>
                                  updateProject(idx, (p) => ({
                                    ...p,
                                    architectureEdges:
                                      p.architectureEdges.filter(
                                        (_, i) => i !== eIdx,
                                      ),
                                  }))
                                }
                                aria-label="Remove edge"
                                className="inline-flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-lg border border-white/10 bg-[#111115] text-studio-muted hover:text-red-400"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          ),
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              ) : null}
            </div>
          );
        })}
      </div>
    </SectionCard>
  );
}
