"use client";

import { useState } from "react";
import { ArrowUp, ArrowUpRight, Check, Copy } from "lucide-react";
import { profile as defaultProfile } from "@/lib/data/profile";
import type { ProfileData } from "@/lib/cms/types";
import { ParticleTitle } from "@/components/motion/particle-title";
import { Magnetic } from "@/components/motion/magnetic";
import { RollingText } from "@/components/motion/rolling-text";

interface ContactFooterProps {
  profileData?: ProfileData;
}

export function ContactFooter({
  profileData = defaultProfile,
}: ContactFooterProps) {
  const profile = profileData;
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2400);
    } catch {
      window.location.href = `mailto:${profile.email}`;
    }
  };

  const year = new Date().getFullYear();

  return (
    <footer
      id="contact"
      aria-labelledby="contact-heading"
      className="relative z-10 scroll-mt-16 overflow-hidden pt-24 text-studio-paper sm:pt-36"
    >
      {/* Cinematic Bottom Atmospheric Warm-Amber Horizon Mist Glow (mirrors Hero upper-right cloud light) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[440px] bg-[radial-gradient(ellipse_68%_58%_at_50%_100%,rgba(255,77,0,0.16),rgba(255,140,66,0.05)_48%,transparent_76%)]"
      />

      <div className="studio-container relative z-10 pb-12">
        <span className="eyebrow-pill">
          <span className="h-1.5 w-1.5 rounded-full bg-studio-volt" />
          05 / Start A Conversation
        </span>

        {/* Monumental Closing Display Statement */}
        <ParticleTitle
          id="contact-heading"
          className="mt-8 font-display text-[clamp(2.8rem,8vw,7.5rem)] font-semibold leading-[0.94] tracking-[-0.045em] text-studio-paper"
          lines={[
            [{ text: "HAVE A SYSTEM" }],
            [{ text: "worth building?", italic: true, accent: true }],
          ]}
        />

        {/* Magnetic Giant Email Action Row */}
        <div className="mt-12 flex flex-wrap items-center gap-4">
          <Magnetic strength={0.2}>
            <button
              type="button"
              onClick={handleCopy}
              data-cursor={copied ? "COPIED ✓" : "COPY"}
              className={`group inline-flex items-center gap-4 rounded-full border px-7 py-5 text-left backdrop-blur-md transition-colors duration-300 ${
                copied
                  ? "border-studio-volt/60 bg-studio-volt/10 text-studio-volt"
                  : "border-white/15 bg-[#111115]/85 text-studio-paper hover:border-studio-accent hover:bg-studio-accent hover:text-white"
              }`}
            >
              <span className="font-display text-lg font-medium tracking-tight sm:text-2xl">
                {profile.email}
              </span>
              <span
                className={`inline-flex h-9 w-9 items-center justify-center rounded-full ${
                  copied ? "bg-studio-volt/20 text-studio-volt" : "bg-white/10 text-current"
                }`}
              >
                {copied ? (
                  <Check className="h-4 w-4" />
                ) : (
                  <Copy className="h-4 w-4" />
                )}
              </span>
            </button>
          </Magnetic>

          <Magnetic strength={0.22}>
            <a
              href={`mailto:${profile.email}`}
              data-cursor="MAIL ↗"
              className="group inline-flex items-center gap-2.5 rounded-full bg-studio-paper px-7 py-5 font-mono text-xs font-semibold uppercase tracking-[0.16em] text-[#0A0A0B] transition-colors hover:bg-studio-accent hover:text-white"
            >
              <RollingText text="Open Mail Client" />
              <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </a>
          </Magnetic>
        </div>

        <p
          aria-live="polite"
          className="mt-4 h-5 font-mono text-xs uppercase tracking-[0.18em] text-studio-volt"
        >
          {copied ? "✓ Email copied to clipboard." : ""}
        </p>

        {/* Studio Colophon Links Grid */}
        <div className="mt-16 grid gap-8 border-t border-white/10 pt-10 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-studio-muted">
              Social
            </p>
            <div className="mt-4 flex flex-col items-start gap-2.5">
              <a
                href={profile.github}
                target="_blank"
                rel="noreferrer"
                data-cursor="OPEN ↗"
                className="group inline-flex items-center gap-1.5 font-display text-lg text-studio-paper transition-colors hover:text-studio-accent"
              >
                <RollingText text="GitHub" />
                <ArrowUpRight className="h-4 w-4" />
              </a>
              <a
                href={profile.linkedin}
                target="_blank"
                rel="noreferrer"
                data-cursor="OPEN ↗"
                className="group inline-flex items-center gap-1.5 font-display text-lg text-studio-paper transition-colors hover:text-studio-accent"
              >
                <RollingText text="LinkedIn" />
                <ArrowUpRight className="h-4 w-4" />
              </a>
            </div>
          </div>

          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-studio-muted">
              Direct
            </p>
            <div className="mt-4 flex flex-col items-start gap-2.5">
              <a
                href={`tel:${profile.phone.replace(/\s/g, "")}`}
                className="font-display text-lg text-studio-paper transition-colors hover:text-studio-accent"
              >
                {profile.phone}
              </a>
              <a
                href={profile.resume}
                target="_blank"
                rel="noreferrer"
                data-cursor="PDF ↗"
                className="group inline-flex items-center gap-1.5 font-display text-lg text-studio-accent"
              >
                <RollingText text="Download Resume" />
                <ArrowUpRight className="h-4 w-4" />
              </a>
            </div>
          </div>

          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-studio-muted">
              Location
            </p>
            <p className="mt-4 font-display text-lg text-studio-paper">
              {profile.location}
            </p>
            <p className="mt-1 font-mono text-xs text-studio-muted">
              UTC+5:30 · Open to Remote &amp; On-site
            </p>
          </div>

          <div className="flex flex-col items-start justify-between lg:items-end">
            <Magnetic strength={0.25}>
              <a
                href="#top"
                aria-label="Back to top"
                data-cursor="TOP ↑"
                className="inline-flex h-12 w-12 items-center justify-center rounded-full border border-white/15 bg-[#111115]/80 text-studio-paper backdrop-blur-md transition-colors hover:border-studio-accent hover:bg-studio-accent hover:text-white"
              >
                <ArrowUp className="h-5 w-5" />
              </a>
            </Magnetic>
          </div>
        </div>

        {/* Uncluttered Bottom Copyright Strip */}
        <div className="mt-14 flex items-center justify-between border-t border-white/[0.08] pt-6 font-mono text-[11px] uppercase tracking-[0.18em] text-studio-muted">
          <span>
            © {year} {profile.name}
          </span>
        </div>
      </div>
    </footer>
  );
}
