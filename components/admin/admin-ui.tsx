"use client";

import { useState, type ReactNode } from "react";
import { ArrowDown, ArrowUp, Plus, Trash2, X } from "lucide-react";

export function SectionCard({
  title,
  description,
  actions,
  children,
}: {
  title: string;
  description?: string;
  actions?: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="rounded-3xl border border-white/10 bg-[#111115]/90 p-6 sm:p-7">
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-white/[0.08] pb-5">
        <div>
          <h2 className="font-display text-xl font-semibold tracking-tight text-studio-paper sm:text-2xl">
            {title}
          </h2>
          {description ? (
            <p className="mt-1 text-xs leading-relaxed text-studio-muted sm:text-sm">
              {description}
            </p>
          ) : null}
        </div>
        {actions ? <div className="flex items-center gap-2">{actions}</div> : null}
      </div>
      <div className="mt-6">{children}</div>
    </div>
  );
}

export function Field({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: string;
  children: ReactNode;
}) {
  return (
    <label className="block space-y-2">
      <span className="flex items-center justify-between gap-2 font-mono text-[11px] uppercase tracking-[0.16em] text-[#F2F1EC]/75">
        <span>{label}</span>
        {hint ? (
          <span className="normal-case tracking-normal text-[11px] text-studio-muted">
            {hint}
          </span>
        ) : null}
      </span>
      {children}
    </label>
  );
}

export const inputClassName =
  "w-full rounded-xl border border-white/10 bg-[#0A0A0B] px-3.5 py-2.5 text-sm text-studio-paper placeholder:text-studio-muted/60 transition-colors focus:border-studio-accent focus:outline-none";

export function TextInput({
  value,
  onChange,
  placeholder,
  type = "text",
}: {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  type?: string;
}) {
  return (
    <input
      type={type}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      className={inputClassName}
    />
  );
}

export function TextArea({
  value,
  onChange,
  placeholder,
  rows = 3,
}: {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  rows?: number;
}) {
  return (
    <textarea
      rows={rows}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      className={`${inputClassName} resize-y leading-relaxed`}
    />
  );
}

export function TagListEditor({
  label,
  items,
  onChange,
  placeholder = "Add tag and press Enter...",
}: {
  label: string;
  items: string[];
  onChange: (items: string[]) => void;
  placeholder?: string;
}) {
  const [draft, setDraft] = useState("");

  const addTag = () => {
    const cleaned = draft.trim();
    if (!cleaned) return;
    onChange([...items, cleaned]);
    setDraft("");
  };

  return (
    <div className="space-y-2.5">
      <span className="block font-mono text-[11px] uppercase tracking-[0.16em] text-[#F2F1EC]/75">
        {label}
      </span>
      <div className="flex flex-wrap gap-2">
        {items.map((item, idx) => (
          <span
            key={`${item}-${idx}`}
            className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-[#0A0A0B] px-3 py-1 font-mono text-xs text-studio-paper"
          >
            <span>{item}</span>
            <button
              type="button"
              onClick={() => onChange(items.filter((_, i) => i !== idx))}
              aria-label={`Remove ${item}`}
              className="text-studio-muted transition-colors hover:text-studio-accent"
            >
              <X className="h-3 w-3" />
            </button>
          </span>
        ))}
      </div>
      <div className="flex gap-2">
        <input
          type="text"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              addTag();
            }
          }}
          placeholder={placeholder}
          className={inputClassName}
        />
        <button
          type="button"
          onClick={addTag}
          className="inline-flex flex-shrink-0 items-center gap-1.5 rounded-xl border border-white/15 bg-[#0E0E12] px-4 py-2 font-mono text-xs uppercase tracking-[0.14em] text-studio-paper transition-colors hover:border-studio-accent hover:bg-studio-accent hover:text-white"
        >
          <Plus className="h-3.5 w-3.5" />
          Add
        </button>
      </div>
    </div>
  );
}

export function StringListEditor({
  label,
  items,
  onChange,
  placeholder = "Add bullet point...",
}: {
  label: string;
  items: string[];
  onChange: (items: string[]) => void;
  placeholder?: string;
}) {
  const move = (from: number, to: number) => {
    if (to < 0 || to >= items.length) return;
    const copy = [...items];
    const [removed] = copy.splice(from, 1);
    copy.splice(to, 0, removed);
    onChange(copy);
  };

  return (
    <div className="space-y-2.5">
      <div className="flex items-center justify-between gap-2">
        <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#F2F1EC]/75">
          {label}
        </span>
        <button
          type="button"
          onClick={() => onChange([...items, ""])}
          className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-[#0E0E12] px-3 py-1 font-mono text-[10px] uppercase tracking-[0.14em] text-studio-paper transition-colors hover:border-studio-accent hover:text-studio-accent"
        >
          <Plus className="h-3 w-3" />
          Add Line
        </button>
      </div>
      <div className="space-y-2">
        {items.map((line, idx) => (
          <div key={idx} className="flex items-center gap-2">
            <input
              type="text"
              value={line}
              placeholder={placeholder}
              onChange={(e) => {
                const next = [...items];
                next[idx] = e.target.value;
                onChange(next);
              }}
              className={inputClassName}
            />
            <button
              type="button"
              onClick={() => move(idx, idx - 1)}
              disabled={idx === 0}
              aria-label="Move up"
              className="inline-flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-lg border border-white/10 bg-[#0A0A0B] text-studio-muted transition-colors hover:border-white/25 hover:text-studio-paper disabled:opacity-30"
            >
              <ArrowUp className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => move(idx, idx + 1)}
              disabled={idx === items.length - 1}
              aria-label="Move down"
              className="inline-flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-lg border border-white/10 bg-[#0A0A0B] text-studio-muted transition-colors hover:border-white/25 hover:text-studio-paper disabled:opacity-30"
            >
              <ArrowDown className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => onChange(items.filter((_, i) => i !== idx))}
              aria-label="Delete line"
              className="inline-flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-lg border border-white/10 bg-[#0A0A0B] text-studio-muted transition-colors hover:border-red-500/50 hover:text-red-400"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
