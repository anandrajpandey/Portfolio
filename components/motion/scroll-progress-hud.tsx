"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUp } from "lucide-react";

export function ScrollProgressHud() {
  const [percent, setPercent] = useState(0);
  const [footerInView, setFooterInView] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      const scrollTop = window.scrollY;
      const docHeight =
        document.documentElement.scrollHeight - window.innerHeight;
      if (docHeight <= 0) {
        setPercent(0);
        return;
      }
      setPercent(
        Math.min(100, Math.max(0, Math.round((scrollTop / docHeight) * 100))),
      );
    };

    const onMenuToggle = (event: Event) => {
      const detail = (event as CustomEvent<{ open: boolean }>).detail;
      setMenuOpen(Boolean(detail?.open));
    };

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("studio-mobile-menu", onMenuToggle);

    // Hide cleanly when the #contact footer (which has its own Back-to-Top button) enters view
    const contactEl = document.getElementById("contact");
    let observer: IntersectionObserver | null = null;
    if (contactEl) {
      observer = new IntersectionObserver(
        (entries) => {
          setFooterInView(Boolean(entries[0]?.isIntersecting));
        },
        { threshold: 0.08 },
      );
      observer.observe(contactEl);
    }

    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("studio-mobile-menu", onMenuToggle);
      observer?.disconnect();
    };
  }, []);

  const visible = percent >= 8 && !footerInView && !menuOpen;

  return (
    <AnimatePresence>
      {visible ? (
        <motion.button
          key="scroll-hud"
          type="button"
          initial={{ opacity: 0, y: 12, scale: 0.94 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 12, scale: 0.94 }}
          transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          aria-label="Scroll back to top"
          data-cursor="TOP ↑"
          className="group fixed bottom-6 left-6 z-40 hidden items-center gap-2.5 rounded-full border border-white/15 bg-[#111115]/85 px-3.5 py-2 font-mono text-[11px] uppercase tracking-[0.16em] text-studio-paper shadow-[0_12px_32px_rgba(0,0,0,0.55)] backdrop-blur-md transition-colors hover:border-studio-accent lg:inline-flex"
        >
          <span className="tabular-nums text-studio-accent">
            {String(percent).padStart(2, "0")}%
          </span>
          <span className="h-3 w-px bg-white/15" />
          <ArrowUp className="h-3.5 w-3.5 transition-transform group-hover:-translate-y-0.5" />
        </motion.button>
      ) : null}
    </AnimatePresence>
  );
}
