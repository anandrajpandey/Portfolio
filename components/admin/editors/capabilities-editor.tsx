"use client";

import { ArrowDown, ArrowUp, Plus, Trash2 } from "lucide-react";
import type { CapabilityItem } from "@/lib/data/profile";
import {
  Field,
  SectionCard,
  StringListEditor,
  TagListEditor,
  TextArea,
  TextInput,
} from "@/components/admin/admin-ui";

interface CapabilitiesEditorProps {
  capabilities: CapabilityItem[];
  onChange: (capabilities: CapabilityItem[]) => void;
}

function reindex(list: CapabilityItem[]): CapabilityItem[] {
  return list.map((cap, idx) => ({
    ...cap,
    index: String(idx + 1).padStart(2, "0"),
  }));
}

export function CapabilitiesEditor({
  capabilities,
  onChange,
}: CapabilitiesEditorProps) {
  const updateCap = (
    idx: number,
    updater: (cap: CapabilityItem) => CapabilityItem,
  ) => {
    onChange(capabilities.map((cap, i) => (i === idx ? updater(cap) : cap)));
  };

  const moveCap = (from: number, to: number) => {
    if (to < 0 || to >= capabilities.length) return;
    const copy = [...capabilities];
    const [removed] = copy.splice(from, 1);
    copy.splice(to, 0, removed);
    onChange(reindex(copy));
  };

  const addCap = () => {
    const num = capabilities.length + 1;
    onChange(
      reindex([
        ...capabilities,
        {
          id: `capability-${Date.now()}`,
          index: String(num).padStart(2, "0"),
          title: "New Capability",
          tagline: "Short capability tagline",
          description: "Describe your engineering approach and impact.",
          deliverables: ["Key deliverable 1"],
          stack: ["AWS"],
        },
      ]),
    );
  };

  return (
    <SectionCard
      title="Capabilities Accordion"
      description="Edits the expandable smoked-glass capability strips in the 02 / Capabilities section."
      actions={
        <button
          type="button"
          onClick={addCap}
          className="inline-flex items-center gap-1.5 rounded-full bg-studio-accent px-4 py-2 font-mono text-xs font-semibold uppercase tracking-[0.14em] text-white transition-opacity hover:opacity-90"
        >
          <Plus className="h-3.5 w-3.5" />
          Add Capability
        </button>
      }
    >
      <div className="space-y-6">
        {capabilities.map((cap, idx) => (
          <div
            key={`${cap.id}-${idx}`}
            className="rounded-2xl border border-white/10 bg-[#0A0A0B]/90 p-5"
          >
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.08] pb-4">
              <div className="flex items-center gap-3">
                <span className="rounded-full border border-studio-accent/35 bg-studio-accent/15 px-2.5 py-0.5 font-mono text-[11px] text-studio-accent">
                  {cap.index}
                </span>
                <h3 className="font-display text-lg font-semibold text-studio-paper">
                  {cap.title || "Untitled Capability"}
                </h3>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => moveCap(idx, idx - 1)}
                  disabled={idx === 0}
                  aria-label="Move capability up"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 bg-[#111115] text-studio-muted hover:text-studio-paper disabled:opacity-30"
                >
                  <ArrowUp className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => moveCap(idx, idx + 1)}
                  disabled={idx === capabilities.length - 1}
                  aria-label="Move capability down"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 bg-[#111115] text-studio-muted hover:text-studio-paper disabled:opacity-30"
                >
                  <ArrowDown className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onChange(reindex(capabilities.filter((_, i) => i !== idx)))
                  }
                  disabled={capabilities.length <= 1}
                  aria-label="Delete capability"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 bg-[#111115] text-studio-muted hover:border-red-500/50 hover:text-red-400 disabled:opacity-30"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <Field label="Title">
                <TextInput
                  value={cap.title}
                  onChange={(v) => updateCap(idx, (c) => ({ ...c, title: v }))}
                />
              </Field>
              <Field label="Tagline">
                <TextInput
                  value={cap.tagline}
                  onChange={(v) =>
                    updateCap(idx, (c) => ({ ...c, tagline: v }))
                  }
                />
              </Field>
            </div>

            <div className="mt-4">
              <Field label="Description">
                <TextArea
                  rows={3}
                  value={cap.description}
                  onChange={(v) =>
                    updateCap(idx, (c) => ({ ...c, description: v }))
                  }
                />
              </Field>
            </div>

            <div className="mt-4">
              <StringListEditor
                label="Deliverables"
                items={cap.deliverables}
                onChange={(deliverables) =>
                  updateCap(idx, (c) => ({ ...c, deliverables }))
                }
                placeholder="Key deliverable..."
              />
            </div>

            <div className="mt-4">
              <TagListEditor
                label="Stack Pills"
                items={cap.stack}
                onChange={(stack) => updateCap(idx, (c) => ({ ...c, stack }))}
                placeholder="Add technology..."
              />
            </div>
          </div>
        ))}
      </div>
    </SectionCard>
  );
}
