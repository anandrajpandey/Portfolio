"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import {
  navItems as defaultNavItems,
  profile as defaultProfile,
  type NavItem,
} from "@/lib/data/profile";
import type { ProfileData } from "@/lib/cms/types";
import { Magnetic } from "@/components/motion/magnetic";
import { RollingText } from "@/components/motion/rolling-text";

interface StudioNavbarProps {
  profileData?: ProfileData;
  navItemsData?: NavItem[];
}

export function StudioNavbar({
  profileData = defaultProfile,
  navItemsData = defaultNavItems,
}: StudioNavbarProps) {
  const profile = profileData;
  const navItems = navItemsData;
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [istTime, setIstTime] = useState("");

  useEffect(() => {
    const updateClock = () => {
      const formatted = new Intl.DateTimeFormat("en-IN", {
        timeZone: "Asia/Kolkata",
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hour12: false,
      }).format(new Date());
      setIstTime(formatted);
    };

    updateClock();
    const timer = window.setInterval(updateClock, 1000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 32);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    window.dispatchEvent(
      new CustomEvent("studio-mobile-menu", { detail: { open: menuOpen } }),
    );
    if (!menuOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [menuOpen]);

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-50 transition-all duration-500 ease-expo ${
          scrolled
            ? "border-b border-white/10 bg-studio-black/85 py-3.5 backdrop-blur-md"
            : "bg-transparent py-6"
        }`}
      >
        <div className="studio-container flex items-center justify-between gap-6">
          {/* Left Identity & Live IST Clock */}
          <div className="flex items-center gap-6">
            <a
              href="#top"
              className="group inline-flex items-center gap-2.5 font-display text-sm font-semibold uppercase tracking-[0.12em] text-studio-paper"
            >
              <span className="inline-block h-2 w-2 rounded-full bg-studio-accent transition-transform duration-300 group-hover:scale-125" />
              <RollingText text={profile.shortName} />
            </a>

            <span className="hidden items-center gap-2 font-mono text-[11px] uppercase tracking-[0.16em] text-studio-muted xl:inline-flex">
              <span className="text-white/25">/</span>
              <span>BLR {istTime || "00:00:00"} IST</span>
            </span>
          </div>

          {/* Center Desktop Navigation */}
          <nav
            aria-label="Primary navigation"
            className="hidden items-center gap-7 lg:flex"
          >
            {navItems.map((item) => (
              <a
                key={item.id}
                href={`#${item.id}`}
                className="group inline-flex items-baseline gap-1.5 font-mono text-xs uppercase tracking-[0.16em] text-studio-paper/75 transition-colors hover:text-studio-paper"
              >
                <span className="text-[10px] text-studio-accent">
                  {item.index}
                </span>
                <RollingText text={item.label} />
              </a>
            ))}
          </nav>

          {/* Right Resume CTA & Mobile Trigger */}
          <div className="flex items-center gap-3">
            <Magnetic strength={0.22} className="hidden sm:inline-flex">
              <a
                href={profile.resume}
                target="_blank"
                rel="noreferrer"
                data-cursor="OPEN ↗"
                className="group inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/[0.04] px-4 py-2 font-mono text-[11px] uppercase tracking-[0.16em] text-studio-paper transition-colors hover:border-studio-accent hover:bg-studio-accent hover:text-white"
              >
                <RollingText text="Resume" />
                <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </a>
            </Magnetic>

            <button
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-expanded={menuOpen}
              aria-label={menuOpen ? "Close menu" : "Open menu"}
              className="inline-flex h-10 items-center gap-2 rounded-full border border-white/20 bg-studio-surface px-4 font-mono text-[11px] uppercase tracking-[0.16em] text-studio-paper transition-colors hover:border-studio-accent lg:hidden"
            >
              <span>{menuOpen ? "Close" : "Menu"}</span>
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  menuOpen ? "bg-studio-accent" : "bg-studio-volt"
                }`}
              />
            </button>
          </div>
        </div>
      </header>

      {/* Fullscreen Kinetic Mobile Navigation Overlay */}
      <AnimatePresence>
        {menuOpen ? (
          <motion.div
            key="mobile-overlay"
            initial={{ y: "-100%" }}
            animate={{ y: 0 }}
            exit={{ y: "-100%" }}
            transition={{ duration: 0.65, ease: [0.76, 0, 0.24, 1] }}
            className="fixed inset-0 z-40 flex flex-col justify-between bg-studio-black px-6 pb-10 pt-28 text-studio-paper lg:hidden"
          >
            <nav aria-label="Mobile menu" className="my-auto">
              <ul className="space-y-4">
                {navItems.map((item, idx) => (
                  <motion.li
                    key={item.id}
                    initial={{ opacity: 0, y: 24 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                      delay: 0.12 + idx * 0.06,
                      duration: 0.5,
                      ease: [0.16, 1, 0.3, 1],
                    }}
                  >
                    <a
                      href={`#${item.id}`}
                      onClick={() => setMenuOpen(false)}
                      className="flex items-baseline gap-4 border-b border-white/10 pb-3 font-display text-4xl font-semibold tracking-tight text-studio-paper transition-colors hover:text-studio-accent"
                    >
                      <span className="font-mono text-xs text-studio-accent">
                        {item.index}
                      </span>
                      <span>{item.label}</span>
                    </a>
                  </motion.li>
                ))}
              </ul>
            </nav>

            <div className="flex flex-wrap items-center justify-between gap-4 border-t border-white/15 pt-5 font-mono text-xs uppercase tracking-[0.16em] text-studio-muted">
              <a
                href={profile.resume}
                target="_blank"
                rel="noreferrer"
                onClick={() => setMenuOpen(false)}
                className="text-studio-accent"
              >
                Download Resume ↗
              </a>
              <span>{profile.location}</span>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </>
  );
}
