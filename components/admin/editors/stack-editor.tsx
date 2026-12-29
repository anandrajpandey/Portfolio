"use client";

import { ArrowDown, ArrowUp, Plus, Trash2 } from "lucide-react";
import type { WorkshopCategory } from "@/lib/data/workshop";
import {
  Field,
  SectionCard,
  TextInput,
  inputClassName,
} from "@/components/admin/admin-ui";

interface StackEditorProps {
  categories: WorkshopCategory[];
  onChange: (categories: WorkshopCategory[]) => void;
}

function reindex(list: WorkshopCategory[]): WorkshopCategory[] {
  return list.map((cat, i) => ({
    ...cat,
    index: String(i + 1).padStart(2, "0"),
  }));
}

export function StackEditor({ categories, onChange }: StackEditorProps) {
  const updateCategory = (
    idx: number,
    updater: (cat: WorkshopCategory) => WorkshopCategory,
  ) => {
    const next = categories.map((cat, i) => (i === idx ? updater(cat) : cat));
    onChange(next);
  };

  const moveCategory = (from: number, to: number) => {
    if (to < 0 || to >= categories.length) return;
    const copy = [...categories];
    const [removed] = copy.splice(from, 1);
    copy.splice(to, 0, removed);
    onChange(reindex(copy));
  };

  const addCategory = () => {
    const num = categories.length + 1;
    onChange(
      reindex([
        ...categories,
        {
          id: `category-${Date.now()}`,
          index: String(num).padStart(2, "0"),
          name: "New Category",
          annotation: "Short category description",
          items: [{ name: "New Tool", role: "Role in production" }],
        },
      ]),
    );
  };

  const deleteCategory = (idx: number) => {
    if (categories.length <= 1) return;
    onChange(reindex(categories.filter((_, i) => i !== idx)));
  };

  return (
    <SectionCard
      title="Technical Stack Categories & Tools"
      description="Controls the horizontal looping stack slider, category jump pills, and live telemetry readout bar."
      actions={
        <button
          type="button"
          onClick={addCategory}
          className="inline-flex items-center gap-1.5 rounded-full bg-studio-accent px-4 py-2 font-mono text-xs font-semibold uppercase tracking-[0.14em] text-white transition-opacity hover:opacity-90"
        >
          <Plus className="h-3.5 w-3.5" />
          Add Category
        </button>
      }
    >
      <div className="space-y-6">
        {categories.map((cat, catIdx) => (
          <div
            key={`${cat.id}-${catIdx}`}
            className="rounded-2xl border border-white/10 bg-[#0A0A0B]/90 p-5"
          >
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.08] pb-4">
              <div className="flex items-center gap-3">
                <span className="rounded-full border border-studio-accent/35 bg-studio-accent/15 px-2.5 py-0.5 font-mono text-[11px] text-studio-accent">
                  {cat.index}
                </span>
                <h3 className="font-display text-lg font-semibold text-studio-paper">
                  {cat.name || "Untitled Category"}
                </h3>
                <span className="font-mono text-[11px] text-studio-muted">
                  ({cat.items.length} tools)
                </span>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => moveCategory(catIdx, catIdx - 1)}
                  disabled={catIdx === 0}
                  aria-label="Move category up"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 bg-[#111115] text-studio-muted hover:text-studio-paper disabled:opacity-30"
                >
                  <ArrowUp className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => moveCategory(catIdx, catIdx + 1)}
                  disabled={catIdx === categories.length - 1}
                  aria-label="Move category down"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 bg-[#111115] text-studio-muted hover:text-studio-paper disabled:opacity-30"
                >
                  <ArrowDown className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => deleteCategory(catIdx)}
                  disabled={categories.length <= 1}
                  aria-label="Delete category"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 bg-[#111115] text-studio-muted hover:border-red-500/50 hover:text-red-400 disabled:opacity-30"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <Field label="Category Name">
                <TextInput
                  value={cat.name}
                  onChange={(v) =>
                    updateCategory(catIdx, (c) => ({
                      ...c,
                      name: v,
                      id:
                        v
                          .toLowerCase()
                          .replace(/[^a-z0-9]+/g, "-")
                          .replace(/^-|-$/g, "") || c.id,
                    }))
                  }
                />
              </Field>
              <Field label="Annotation">
                <TextInput
                  value={cat.annotation}
                  onChange={(v) =>
                    updateCategory(catIdx, (c) => ({ ...c, annotation: v }))
                  }
                />
              </Field>
            </div>

            {/* Nested Tools */}
            <div className="mt-5 space-y-2.5 border-t border-white/[0.06] pt-4">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-studio-muted">
                  Tools in {cat.name}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    updateCategory(catIdx, (c) => ({
                      ...c,
                      items: [...c.items, { name: "", role: "" }],
                    }))
                  }
                  className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-[#111115] px-3 py-1 font-mono text-[10px] uppercase tracking-[0.14em] text-studio-paper transition-colors hover:border-studio-accent hover:text-studio-accent"
                >
                  <Plus className="h-3 w-3" />
                  Add Tool
                </button>
              </div>

              <div className="space-y-2">
                {cat.items.map((tool, toolIdx) => (
                  <div
                    key={toolIdx}
                    className="grid items-center gap-2 sm:grid-cols-[1fr_2fr_auto]"
                  >
                    <input
                      type="text"
                      value={tool.name}
                      placeholder="Tool name (e.g. Docker)"
                      onChange={(e) =>
                        updateCategory(catIdx, (c) => ({
                          ...c,
                          items: c.items.map((it, i) =>
                            i === toolIdx ? { ...it, name: e.target.value } : it,
                          ),
                        }))
                      }
                      className={inputClassName}
                    />
                    <input
                      type="text"
                      value={tool.role}
                      placeholder="Telemetry role description"
                      onChange={(e) =>
                        updateCategory(catIdx, (c) => ({
                          ...c,
                          items: c.items.map((it, i) =>
                            i === toolIdx ? { ...it, role: e.target.value } : it,
                          ),
                        }))
                      }
                      className={inputClassName}
                    />
                    <button
                      type="button"
                      onClick={() =>
                        updateCategory(catIdx, (c) => ({
                          ...c,
                          items: c.items.filter((_, i) => i !== toolIdx),
                        }))
                      }
                      aria-label={`Remove ${tool.name}`}
                      className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-[#111115] text-studio-muted transition-colors hover:border-red-500/50 hover:text-red-400"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>
    </SectionCard>
  );
}
