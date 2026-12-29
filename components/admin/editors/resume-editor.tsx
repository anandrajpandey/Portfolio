"use client";

import { useRef, useState } from "react";
import { ArrowUpRight, CheckCircle2, FileText, Upload } from "lucide-react";
import type { PortfolioContent, StorageStatus } from "@/lib/cms/types";
import { Field, SectionCard, TextInput } from "@/components/admin/admin-ui";

interface ResumeEditorProps {
  content: PortfolioContent;
  storage: StorageStatus;
  onResumeUploaded: (updated: PortfolioContent) => void;
  onChangeResumeUrl: (url: string) => void;
}

export function ResumeEditor({
  content,
  storage,
  onResumeUploaded,
  onChangeResumeUrl,
}: ResumeEditorProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [dragging, setDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const handleUpload = async (file: File) => {
    setError(null);
    setSuccessMsg(null);

    if (!file.name.toLowerCase().endsWith(".pdf") && file.type !== "application/pdf") {
      setError("Please select a valid PDF file (.pdf).");
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      setError("Resume PDF must be 10 MB or smaller.");
      return;
    }

    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);

      const res = await fetch("/api/admin/resume", {
        method: "POST",
        body: formData,
      });

      const data = (await res.json()) as {
        content?: PortfolioContent;
        error?: string;
      };

      if (!res.ok || !data.content) {
        throw new Error(data.error || "Resume upload failed.");
      }

      onResumeUploaded(data.content);
      setSuccessMsg(
        `Uploaded "${file.name}" (${(file.size / 1024).toFixed(1)} KB) and updated all Resume links live.`,
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed.");
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  return (
    <div className="space-y-6">
      <SectionCard
        title="Upload Resume PDF"
        description={`Uploads directly to ${
          storage.mode === "s3"
            ? `AWS S3 (${storage.bucket})`
            : "local ./data/ storage (S3 used automatically when env vars are configured)"
        } and updates every Download Resume button across the navbar, hero, and footer immediately.`}
      >
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragging(false);
            const file = e.dataTransfer.files?.[0];
            if (file) void handleUpload(file);
          }}
          className={`flex flex-col items-center justify-center rounded-2xl border-2 border-dashed px-6 py-12 text-center transition-colors ${
            dragging
              ? "border-studio-accent bg-studio-accent/10"
              : "border-white/15 bg-[#0A0A0B]/70 hover:border-studio-accent/50"
          }`}
        >
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-studio-accent/35 bg-studio-accent/10 text-studio-accent">
            <Upload className="h-6 w-6" />
          </div>
          <p className="mt-4 font-display text-lg font-medium text-studio-paper">
            {uploading ? "Uploading Resume PDF..." : "Drop your new resume PDF here"}
          </p>
          <p className="mt-1 font-mono text-xs text-studio-muted">
            PDF only · up to 10 MB · published instantly with cache-busting
          </p>

          <input
            ref={inputRef}
            type="file"
            accept="application/pdf,.pdf"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) void handleUpload(file);
            }}
          />

          <button
            type="button"
            disabled={uploading}
            onClick={() => inputRef.current?.click()}
            className="mt-6 inline-flex items-center gap-2 rounded-full bg-studio-paper px-6 py-3 font-mono text-xs font-semibold uppercase tracking-[0.16em] text-[#0A0A0B] transition-colors hover:bg-studio-accent hover:text-white disabled:opacity-50"
          >
            <Upload className="h-4 w-4" />
            {uploading ? "Uploading..." : "Choose PDF File"}
          </button>
        </div>

        {error ? (
          <p className="mt-4 rounded-xl border border-red-500/40 bg-red-500/10 px-4 py-3 font-mono text-xs text-red-300">
            {error}
          </p>
        ) : null}

        {successMsg ? (
          <p className="mt-4 flex items-center gap-2 rounded-xl border border-studio-volt/40 bg-studio-volt/10 px-4 py-3 font-mono text-xs text-studio-volt">
            <CheckCircle2 className="h-4 w-4 flex-shrink-0" />
            <span>{successMsg}</span>
          </p>
        ) : null}

        {/* Active Resume Status */}
        <div className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-white/10 bg-[#0A0A0B] p-5">
          <div className="flex items-center gap-3.5">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-white/10 bg-[#111115] text-studio-accent">
              <FileText className="h-5 w-5" />
            </div>
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-studio-muted">
                Active Resume
              </p>
              <p className="mt-0.5 font-display text-base font-medium text-studio-paper">
                {content.meta.resumeFilename || "resume_aiml.pdf"}
              </p>
              <p className="mt-0.5 font-mono text-[11px] text-studio-muted">
                Link: <span className="text-[#F2F1EC]/80">{content.profile.resume}</span>
                {content.meta.resumeUpdatedAt
                  ? ` · Updated ${new Date(content.meta.resumeUpdatedAt).toLocaleString()}`
                  : ""}
              </p>
            </div>
          </div>

          <a
            href={content.profile.resume}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-[#111115] px-4 py-2 font-mono text-xs uppercase tracking-[0.14em] text-studio-paper transition-colors hover:border-studio-accent hover:text-studio-accent"
          >
            Preview PDF
            <ArrowUpRight className="h-3.5 w-3.5" />
          </a>
        </div>
      </SectionCard>

      <SectionCard
        title="Custom Resume URL Override (Optional)"
        description="Uploading a PDF automatically sets this to /api/resume. You can also paste an external URL (e.g. Google Drive or CloudFront link) and click Save Changes."
      >
        <Field label="Resume URL" hint="Used in Navbar, Hero & Footer">
          <TextInput
            value={content.profile.resume}
            onChange={onChangeResumeUrl}
            placeholder="/api/resume or https://..."
          />
        </Field>
      </SectionCard>
    </div>
  );
}
