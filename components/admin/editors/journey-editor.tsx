"use client";

import { ArrowDown, ArrowUp, Plus, Trash2 } from "lucide-react";
import type { JourneyEntry } from "@/lib/data/journey";
import {
  Field,
  SectionCard,
  StringListEditor,
  TextArea,
  TextInput,
  inputClassName,
} from "@/components/admin/admin-ui";

interface JourneyEditorProps {
  entries: JourneyEntry[];
  onChange: (entries: JourneyEntry[]) => void;
}

const CATEGORIES: JourneyEntry["category"][] = [
  "CERTIFICATION",
  "EXPERIENCE",
  "EDUCATION",
  "MILESTONE",
];

function reindex(list: JourneyEntry[]): JourneyEntry[] {
  return list.map((entry, idx) => ({
    ...entry,
    marker: `NODE ${String(idx + 1).padStart(2, "0")}`,
  }));
}

export function JourneyEditor({ entries, onChange }: JourneyEditorProps) {
  const updateEntry = (
    idx: number,
    updater: (entry: JourneyEntry) => JourneyEntry,
  ) => {
    onChange(entries.map((e, i) => (i === idx ? updater(e) : e)));
  };

  const moveEntry = (from: number, to: number) => {
    if (to < 0 || to >= entries.length) return;
    const copy = [...entries];
    const [removed] = copy.splice(from, 1);
    copy.splice(to, 0, removed);
    onChange(reindex(copy));
  };

  const addEntry = () => {
    const num = entries.length + 1;
    onChange(
      reindex([
        ...entries,
        {
          id: `journey-${Date.now()}`,
          marker: `NODE ${String(num).padStart(2, "0")}`,
          period: "2026 — PRESENT",
          category: "EXPERIENCE",
          title: "New Role / Milestone",
          organization: "Organization Name",
          location: "",
          summary: "Brief summary of responsibilities and outcomes.",
          details: ["Key highlight or achievement."],
        },
      ]),
    );
  };

  return (
    <SectionCard
      title="Experience, Credentials & Education"
      description="Entries with category CERTIFICATION appear in the featured top spotlight card; all other entries render on the vertical timeline rail."
      actions={
        <button
          type="button"
          onClick={addEntry}
          className="inline-flex items-center gap-1.5 rounded-full bg-studio-accent px-4 py-2 font-mono text-xs font-semibold uppercase tracking-[0.14em] text-white transition-opacity hover:opacity-90"
        >
          <Plus className="h-3.5 w-3.5" />
          Add Entry
        </button>
      }
    >
      <div className="space-y-6">
        {entries.map((entry, idx) => (
          <div
            key={`${entry.id}-${idx}`}
            className="rounded-2xl border border-white/10 bg-[#0A0A0B]/90 p-5"
          >
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.08] pb-4">
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="rounded-full border border-studio-accent/35 bg-studio-accent/15 px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.14em] text-studio-accent">
                  {entry.category}
                </span>
                <h3 className="font-display text-lg font-semibold text-studio-paper">
                  {entry.title || "Untitled Entry"}
                </h3>
                <span className="font-mono text-xs text-studio-muted">
                  · {entry.organization}
                </span>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => moveEntry(idx, idx - 1)}
                  disabled={idx === 0}
                  aria-label="Move entry up"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 bg-[#111115] text-studio-muted hover:text-studio-paper disabled:opacity-30"
                >
                  <ArrowUp className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => moveEntry(idx, idx + 1)}
                  disabled={idx === entries.length - 1}
                  aria-label="Move entry down"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 bg-[#111115] text-studio-muted hover:text-studio-paper disabled:opacity-30"
                >
                  <ArrowDown className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onChange(reindex(entries.filter((_, i) => i !== idx)))
                  }
                  aria-label="Delete entry"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 bg-[#111115] text-studio-muted hover:border-red-500/50 hover:text-red-400"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <Field label="Category">
                <select
                  value={entry.category}
                  onChange={(e) =>
                    updateEntry(idx, (it) => ({
                      ...it,
                      category: e.target.value as JourneyEntry["category"],
                    }))
                  }
                  className={inputClassName}
                >
                  {CATEGORIES.map((cat) => (
                    <option key={cat} value={cat} className="bg-[#0A0A0B]">
                      {cat}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label="Period">
                <TextInput
                  value={entry.period}
                  onChange={(v) =>
                    updateEntry(idx, (it) => ({ ...it, period: v }))
                  }
                  placeholder="e.g. JAN 2025 — PRESENT"
                />
              </Field>
              <Field label="Location (Optional)">
                <TextInput
                  value={entry.location ?? ""}
                  onChange={(v) =>
                    updateEntry(idx, (it) => ({
                      ...it,
                      location: v || undefined,
                    }))
                  }
                  placeholder="e.g. Bengaluru / Remote"
                />
              </Field>
              <Field label="Title">
                <TextInput
                  value={entry.title}
                  onChange={(v) =>
                    updateEntry(idx, (it) => ({ ...it, title: v }))
                  }
                />
              </Field>
              <Field label="Organization">
                <TextInput
                  value={entry.organization}
                  onChange={(v) =>
                    updateEntry(idx, (it) => ({ ...it, organization: v }))
                  }
                />
              </Field>
            </div>

            <div className="mt-4">
              <Field label="Summary">
                <TextArea
                  rows={2}
                  value={entry.summary}
                  onChange={(v) =>
                    updateEntry(idx, (it) => ({ ...it, summary: v }))
                  }
                />
              </Field>
            </div>

            <div className="mt-4">
              <StringListEditor
                label="Detail Bullets"
                items={entry.details}
                onChange={(details) =>
                  updateEntry(idx, (it) => ({ ...it, details }))
                }
              />
            </div>

            {entry.category === "CERTIFICATION" ? (
              <div className="mt-4 grid gap-4 border-t border-white/[0.06] pt-4 sm:grid-cols-3">
                <Field label="Badge Image Path">
                  <TextInput
                    value={entry.badgeImage ?? ""}
                    onChange={(v) =>
                      updateEntry(idx, (it) => ({
                        ...it,
                        badgeImage: v || undefined,
                      }))
                    }
                    placeholder="/aws-certified-developer-associate (1).png"
                  />
                </Field>
                <Field label="Verification URL">
                  <TextInput
                    type="url"
                    value={entry.verificationUrl ?? ""}
                    onChange={(v) =>
                      updateEntry(idx, (it) => ({
                        ...it,
                        verificationUrl: v || undefined,
                      }))
                    }
                  />
                </Field>
                <Field label="Verification Button Label">
                  <TextInput
                    value={entry.verificationLabel ?? ""}
                    onChange={(v) =>
                      updateEntry(idx, (it) => ({
                        ...it,
                        verificationLabel: v || undefined,
                      }))
                    }
                    placeholder="Verify on Credly"
                  />
                </Field>
              </div>
            ) : null}
          </div>
        ))}
      </div>
    </SectionCard>
  );
}
