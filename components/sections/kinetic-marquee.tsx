import {
  marqueeItemsBottom as defaultMarqueeBottom,
  marqueeItemsTop as defaultMarqueeTop,
} from "@/lib/data/profile";

interface KineticMarqueeProps {
  itemsTop?: string[];
  itemsBottom?: string[];
}

export function KineticMarquee({
  itemsTop = defaultMarqueeTop,
  itemsBottom = defaultMarqueeBottom,
}: KineticMarqueeProps) {
  const marqueeItemsTop = itemsTop;
  const marqueeItemsBottom = itemsBottom;
  return (
    <div
      aria-hidden="true"
      className="marquee-track relative z-10 overflow-hidden bg-[#0A0A0B]/80 py-8 backdrop-blur-md select-none"
    >
      {/* Feathered atmospheric top & bottom hairline mist edges */}
      <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#F2F1EC]/10 to-transparent" />
      <div className="pointer-events-none absolute inset-x-1/4 top-0 h-px bg-gradient-to-r from-transparent via-studio-accent/35 to-transparent" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-[#F2F1EC]/10 to-transparent" />
      <div className="pointer-events-none absolute inset-x-1/4 bottom-0 h-px bg-gradient-to-r from-transparent via-studio-accent/25 to-transparent" />

      <div className="marquee-mask">
        {/* Top Track — Left */}
        <div className="flex w-max animate-marquee-left items-center gap-8 whitespace-nowrap">
          {[...marqueeItemsTop, ...marqueeItemsTop].map((item, idx) => (
            <span key={`top-${idx}`} className="inline-flex items-center gap-8">
              <span className="font-display text-2xl font-semibold tracking-[-0.03em] text-studio-paper/90 sm:text-4xl">
                {item}
              </span>
              <span className="h-1.5 w-1.5 rounded-full bg-studio-accent shadow-[0_0_10px_rgba(255,77,0,0.65)]" />
            </span>
          ))}
        </div>

        {/* Bottom Track — Right (Editorial Italic Serif Contrast) */}
        <div className="mt-3.5 flex w-max animate-marquee-right items-center gap-8 whitespace-nowrap">
          {[...marqueeItemsBottom, ...marqueeItemsBottom].map((item, idx) => (
            <span key={`bot-${idx}`} className="inline-flex items-center gap-8">
              <span className="font-serif text-2xl italic tracking-wide text-[#F2F1EC]/50 sm:text-4xl">
                {item}
              </span>
              <span className="font-mono text-xs text-studio-accent/85">✦</span>
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
