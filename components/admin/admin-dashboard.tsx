"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowUpRight,
  Briefcase,
  CheckCircle2,
  Cloud,
  Cpu,
  FileUp,
  FolderKanban,
  HardDrive,
  Layers,
  Lock,
  LogOut,
  RotateCcw,
  Save,
  User,
} from "lucide-react";
import type { PortfolioContent, StorageStatus } from "@/lib/cms/types";
import { ResumeEditor } from "@/components/admin/editors/resume-editor";
import { ProfileEditor } from "@/components/admin/editors/profile-editor";
import { ProjectsEditor } from "@/components/admin/editors/projects-editor";
import { StackEditor } from "@/components/admin/editors/stack-editor";
import { CapabilitiesEditor } from "@/components/admin/editors/capabilities-editor";
import { JourneyEditor } from "@/components/admin/editors/journey-editor";

type AdminTab =
  | "resume"
  | "profile"
  | "projects"
  | "stack"
  | "capabilities"
  | "journey";

const TABS: Array<{ id: AdminTab; label: string; icon: typeof FileUp }> = [
  { id: "resume", label: "Resume PDF", icon: FileUp },
  { id: "profile", label: "Hero & Profile", icon: User },
  { id: "projects", label: "Projects", icon: FolderKanban },
  { id: "stack", label: "Tech Stack", icon: Cpu },
  { id: "capabilities", label: "Capabilities", icon: Layers },
  { id: "journey", label: "Journey", icon: Briefcase },
];

export function AdminDashboard() {
  const [checkingSession, setCheckingSession] = useState(true);
  const [authenticated, setAuthenticated] = useState(false);
  const [authConfigured, setAuthConfigured] = useState(true);
  const [usingDevDefault, setUsingDevDefault] = useState(false);
  const [storage, setStorage] = useState<StorageStatus>({ mode: "local" });

  const [password, setPassword] = useState("");
  const [loginError, setLoginError] = useState<string | null>(null);
  const [loggingIn, setLoggingIn] = useState(false);

  const [activeTab, setActiveTab] = useState<AdminTab>("resume");
  const [content, setContent] = useState<PortfolioContent | null>(null);
  const [savedSnapshot, setSavedSnapshot] = useState<string>("");
  const [saving, setSaving] = useState(false);
  const [resetting, setResetting] = useState(false);
  const [toast, setToast] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const showToast = useCallback(
    (type: "success" | "error", text: string) => {
      setToast({ type, text });
      window.setTimeout(() => {
        setToast((prev) => (prev?.text === text ? null : prev));
      }, 4500);
    },
    [],
  );

  const loadContent = useCallback(async () => {
    const res = await fetch("/api/admin/content", { cache: "no-store" });
    if (res.status === 401) {
      setAuthenticated(false);
      return;
    }
    const data = (await res.json()) as {
      content?: PortfolioContent;
      storage?: StorageStatus;
      error?: string;
    };
    if (!res.ok || !data.content) {
      throw new Error(data.error || "Failed to load content.");
    }
    setContent(data.content);
    setSavedSnapshot(JSON.stringify(data.content));
    if (data.storage) setStorage(data.storage);
  }, []);

  useEffect(() => {
    let active = true;
    const check = async () => {
      try {
        const res = await fetch("/api/admin/session", { cache: "no-store" });
        const data = (await res.json()) as {
          authenticated: boolean;
          authConfigured: boolean;
          usingDevDefaultPassword: boolean;
          storage: StorageStatus;
        };
        if (!active) return;
        setAuthConfigured(data.authConfigured);
        setUsingDevDefault(data.usingDevDefaultPassword);
        setStorage(data.storage);
        setAuthenticated(data.authenticated);
        if (data.authenticated) {
          await loadContent();
        }
      } catch {
        // ignore network hiccup
      } finally {
        if (active) setCheckingSession(false);
      }
    };
    void check();
    return () => {
      active = false;
    };
  }, [loadContent]);

  const isDirty = Boolean(
    content && JSON.stringify(content) !== savedSnapshot,
  );

  const handleSave = useCallback(async () => {
    if (!content || saving) return;
    setSaving(true);
    try {
      const res = await fetch("/api/admin/content", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(content),
      });
      const data = (await res.json()) as {
        content?: PortfolioContent;
        storage?: StorageStatus;
        error?: string;
      };
      if (!res.ok || !data.content) {
        throw new Error(data.error || "Failed to save changes.");
      }
      setContent(data.content);
      setSavedSnapshot(JSON.stringify(data.content));
      if (data.storage) setStorage(data.storage);
      showToast("success", "Changes saved and published live.");
    } catch (err) {
      showToast(
        "error",
        err instanceof Error ? err.message : "Failed to save changes.",
      );
    } finally {
      setSaving(false);
    }
  }, [content, saving, showToast]);

  // Ctrl+S / Cmd+S quick save
  useEffect(() => {
    if (!authenticated) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "s") {
        e.preventDefault();
        if (isDirty) void handleSave();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [authenticated, isDirty, handleSave]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError(null);
    setLoggingIn(true);
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      const data = (await res.json()) as {
        authenticated?: boolean;
        error?: string;
      };
      if (!res.ok || !data.authenticated) {
        setLoginError(data.error || "Invalid password.");
        return;
      }
      setPassword("");
      setAuthenticated(true);
      await loadContent();
    } catch {
      setLoginError("Network error while signing in.");
    } finally {
      setLoggingIn(false);
    }
  };

  const handleLogout = async () => {
    await fetch("/api/admin/logout", { method: "POST" });
    setAuthenticated(false);
    setContent(null);
  };

  const handleReset = async () => {
    const confirmed = window.confirm(
      "Reset all sections (profile, projects, stack, capabilities, journey) back to the codebase defaults?",
    );
    if (!confirmed) return;

    setResetting(true);
    try {
      const res = await fetch("/api/admin/content/reset", { method: "POST" });
      const data = (await res.json()) as {
        content?: PortfolioContent;
        error?: string;
      };
      if (!res.ok || !data.content) {
        throw new Error(data.error || "Failed to reset.");
      }
      setContent(data.content);
      setSavedSnapshot(JSON.stringify(data.content));
      showToast("success", "Portfolio reset to codebase defaults.");
    } catch (err) {
      showToast(
        "error",
        err instanceof Error ? err.message : "Failed to reset.",
      );
    } finally {
      setResetting(false);
    }
  };

  if (checkingSession) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#0A0A0B] font-mono text-xs uppercase tracking-[0.2em] text-studio-muted">
        Initializing Admin Studio...
      </div>
    );
  }

  if (!authenticated) {
    return (
      <div className="relative flex min-h-screen flex-col items-center justify-center bg-[#0A0A0B] px-5 py-12 text-studio-paper">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_55%_45%_at_50%_0%,rgba(255,77,0,0.14),transparent_70%)]"
        />

        <div className="relative z-10 w-full max-w-md rounded-3xl border border-white/10 bg-[#111115]/95 p-8 shadow-[0_24px_80px_rgba(0,0,0,0.75)]">
          <div className="flex items-center justify-between border-b border-white/10 pb-5">
            <div className="inline-flex items-center gap-2.5 font-mono text-xs uppercase tracking-[0.18em] text-studio-paper">
              <span className="h-2 w-2 rounded-full bg-studio-accent" />
              <span>ADMIN STUDIO</span>
            </div>
            <Link
              href="/"
              className="font-mono text-[11px] uppercase tracking-[0.14em] text-studio-muted transition-colors hover:text-studio-accent"
            >
              ← Portfolio
            </Link>
          </div>

          <div className="mt-6">
            <div className="inline-flex h-11 w-11 items-center justify-center rounded-2xl border border-studio-accent/35 bg-studio-accent/10 text-studio-accent">
              <Lock className="h-5 w-5" />
            </div>
            <h1 className="mt-4 font-display text-2xl font-semibold tracking-tight text-studio-paper">
              Sign in to manage portfolio
            </h1>
            <p className="mt-1.5 text-sm leading-relaxed text-studio-muted">
              Update your resume PDF, profile, projects, tech stack,
              capabilities, and timeline without touching code.
            </p>
          </div>

          {!authConfigured ? (
            <div className="mt-5 rounded-2xl border border-amber-500/40 bg-amber-500/10 p-4 font-mono text-xs leading-relaxed text-amber-200">
              <code>ADMIN_PASSWORD</code> is not set in your production
              environment variables yet. Add <code>ADMIN_PASSWORD</code> in AWS
              Amplify Console → Environment variables and redeploy.
            </div>
          ) : null}

          {usingDevDefault ? (
            <div className="mt-5 rounded-2xl border border-white/10 bg-[#0A0A0B] p-3.5 font-mono text-[11px] leading-relaxed text-studio-muted">
              Local dev mode: <code>ADMIN_PASSWORD</code> is not set, so default
              dev password is <span className="text-studio-accent">admin123</span>.
            </div>
          ) : null}

          <form onSubmit={handleLogin} className="mt-6 space-y-4">
            <label className="block space-y-2">
              <span className="block font-mono text-[11px] uppercase tracking-[0.16em] text-[#F2F1EC]/75">
                Admin Password
              </span>
              <input
                type="password"
                autoFocus
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter admin password"
                className="w-full rounded-xl border border-white/15 bg-[#0A0A0B] px-4 py-3 text-sm text-studio-paper placeholder:text-studio-muted/60 focus:border-studio-accent focus:outline-none"
              />
            </label>

            {loginError ? (
              <p className="flex items-center gap-2 rounded-xl border border-red-500/40 bg-red-500/10 px-3.5 py-2.5 font-mono text-xs text-red-300">
                <AlertCircle className="h-4 w-4 flex-shrink-0" />
                <span>{loginError}</span>
              </p>
            ) : null}

            <button
              type="submit"
              disabled={loggingIn || !authConfigured}
              className="w-full rounded-full bg-studio-paper px-6 py-3.5 font-mono text-xs font-semibold uppercase tracking-[0.16em] text-[#0A0A0B] transition-colors hover:bg-studio-accent hover:text-white disabled:opacity-50"
            >
              {loggingIn ? "Signing In..." : "Unlock Admin Studio"}
            </button>
          </form>

          <div className="mt-6 flex items-center justify-between border-t border-white/10 pt-4 font-mono text-[10px] uppercase tracking-[0.16em] text-studio-muted">
            <span className="inline-flex items-center gap-1.5">
              {storage.mode === "s3" ? (
                <>
                  <Cloud className="h-3.5 w-3.5 text-studio-volt" />
                  AWS S3 ({storage.bucket})
                </>
              ) : (
                <>
                  <HardDrive className="h-3.5 w-3.5 text-studio-amber" />
                  Local Disk Fallback
                </>
              )}
            </span>
            <span>HttpOnly Session</span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0A0A0B] text-studio-paper">
      {/* Sticky Top Command Bar */}
      <header className="sticky top-0 z-40 border-b border-white/10 bg-[#0A0A0B]/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3.5 sm:px-6 lg:px-8">
          <div className="flex items-center gap-4">
            <span className="inline-flex items-center gap-2 font-display text-sm font-semibold uppercase tracking-[0.12em]">
              <span className="h-2 w-2 rounded-full bg-studio-accent" />
              ADMIN STUDIO
            </span>

            <span className="hidden items-center gap-1.5 rounded-full border border-white/10 bg-[#111115] px-3 py-1 font-mono text-[10px] uppercase tracking-[0.14em] text-studio-muted sm:inline-flex">
              {storage.mode === "s3" ? (
                <>
                  <Cloud className="h-3 w-3 text-studio-volt" />
                  <span>
                    S3 · {storage.bucket} ({storage.region})
                  </span>
                </>
              ) : (
                <>
                  <HardDrive className="h-3 w-3 text-studio-amber" />
                  <span>Local Fallback (./data)</span>
                </>
              )}
            </span>

            {isDirty ? (
              <span className="rounded-full border border-studio-amber/40 bg-studio-amber/15 px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.14em] text-studio-amber">
                Unsaved edits
              </span>
            ) : null}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Link
              href="/"
              target="_blank"
              className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-[#111115] px-3.5 py-2 font-mono text-[11px] uppercase tracking-[0.14em] text-studio-paper transition-colors hover:border-studio-accent hover:text-studio-accent"
            >
              View Site
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>

            <button
              type="button"
              onClick={handleReset}
              disabled={resetting}
              className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-[#111115] px-3.5 py-2 font-mono text-[11px] uppercase tracking-[0.14em] text-studio-muted transition-colors hover:border-white/30 hover:text-studio-paper disabled:opacity-40"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span className="hidden md:inline">Reset</span>
            </button>

            <button
              type="button"
              onClick={() => void handleSave()}
              disabled={saving || !isDirty}
              className="inline-flex items-center gap-2 rounded-full bg-studio-accent px-5 py-2 font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-white shadow-[0_0_24px_rgba(255,77,0,0.3)] transition-opacity hover:opacity-90 disabled:opacity-40"
            >
              <Save className="h-3.5 w-3.5" />
              {saving ? "Saving..." : "Save Changes"}
            </button>

            <button
              type="button"
              onClick={() => void handleLogout()}
              aria-label="Sign out"
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-[#111115] text-studio-muted transition-colors hover:border-red-500/50 hover:text-red-400"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Toast Notification */}
      {toast ? (
        <div className="fixed bottom-6 right-6 z-50">
          <div
            className={`flex items-center gap-2.5 rounded-2xl border px-4 py-3 font-mono text-xs shadow-2xl backdrop-blur-md ${
              toast.type === "success"
                ? "border-studio-volt/40 bg-[#111115]/95 text-studio-volt"
                : "border-red-500/40 bg-[#111115]/95 text-red-300"
            }`}
          >
            {toast.type === "success" ? (
              <CheckCircle2 className="h-4 w-4" />
            ) : (
              <AlertCircle className="h-4 w-4" />
            )}
            <span>{toast.text}</span>
          </div>
        </div>
      ) : null}

      {/* Main Workspace */}
      <div className="mx-auto grid max-w-7xl gap-6 px-4 py-8 sm:px-6 lg:grid-cols-[240px_1fr] lg:px-8">
        {/* Section Tabs */}
        <aside className="lg:sticky lg:top-24 lg:self-start">
          <nav
            aria-label="Admin sections"
            className="flex gap-2 overflow-x-auto pb-2 lg:flex-col lg:overflow-visible lg:pb-0"
          >
            {TABS.map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`inline-flex flex-shrink-0 items-center gap-3 rounded-2xl border px-4 py-3 text-left font-mono text-xs uppercase tracking-[0.14em] transition-colors ${
                    active
                      ? "border-studio-accent/50 bg-studio-accent/15 text-studio-paper"
                      : "border-white/[0.07] bg-[#111115]/70 text-studio-muted hover:border-white/15 hover:text-studio-paper"
                  }`}
                >
                  <Icon
                    className={`h-4 w-4 ${
                      active ? "text-studio-accent" : "text-studio-muted"
                    }`}
                  />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </nav>

          {content?.meta.updatedAt &&
          content.meta.updatedAt !== new Date(0).toISOString() ? (
            <div className="mt-6 hidden rounded-2xl border border-white/[0.07] bg-[#111115]/60 p-4 font-mono text-[10px] leading-relaxed text-studio-muted lg:block">
              <p className="uppercase tracking-[0.16em] text-[#F2F1EC]/70">
                Last Published
              </p>
              <p className="mt-1">
                {new Date(content.meta.updatedAt).toLocaleString()}
              </p>
              <p className="mt-2 text-[10px] text-studio-muted/80">
                Tip: Press <kbd className="text-studio-paper">Ctrl+S</kbd> to
                save anytime.
              </p>
            </div>
          ) : null}
        </aside>

        {/* Active Editor Canvas */}
        <main className="min-w-0">
          {!content ? (
            <div className="rounded-3xl border border-white/10 bg-[#111115] p-8 font-mono text-xs text-studio-muted">
              Loading portfolio content...
            </div>
          ) : (
            <>
              {activeTab === "resume" ? (
                <ResumeEditor
                  content={content}
                  storage={storage}
                  onResumeUploaded={(updated) => {
                    setContent(updated);
                    setSavedSnapshot(JSON.stringify(updated));
                    showToast("success", "Resume PDF uploaded and live!");
                  }}
                  onChangeResumeUrl={(url) =>
                    setContent({
                      ...content,
                      profile: { ...content.profile, resume: url },
                    })
                  }
                />
              ) : null}

              {activeTab === "profile" ? (
                <ProfileEditor content={content} onChange={setContent} />
              ) : null}

              {activeTab === "projects" ? (
                <ProjectsEditor
                  projects={content.projects}
                  onChange={(projects) => setContent({ ...content, projects })}
                />
              ) : null}

              {activeTab === "stack" ? (
                <StackEditor
                  categories={content.workshopCategories}
                  onChange={(workshopCategories) =>
                    setContent({ ...content, workshopCategories })
                  }
                />
              ) : null}

              {activeTab === "capabilities" ? (
                <CapabilitiesEditor
                  capabilities={content.capabilities}
                  onChange={(capabilities) =>
                    setContent({ ...content, capabilities })
                  }
                />
              ) : null}

              {activeTab === "journey" ? (
                <JourneyEditor
                  entries={content.journeyEntries}
                  onChange={(journeyEntries) =>
                    setContent({ ...content, journeyEntries })
                  }
                />
              ) : null}
            </>
          )}
        </main>
      </div>
    </div>
  );
}
