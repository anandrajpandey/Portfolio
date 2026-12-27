/**
 * Delicate feathered architectural hairline divider with faint central #FF4D00
 * atmospheric glow, replacing harsh horizontal band seams.
 */
export function SectionDivider() {
  return (
    <div aria-hidden="true" className="relative z-10 w-full py-1">
      <div className="studio-container">
        <div className="relative h-px w-full bg-gradient-to-r from-transparent via-[#F2F1EC]/[0.09] to-transparent">
          <div className="absolute inset-x-1/4 top-0 h-px bg-gradient-to-r from-transparent via-studio-accent/35 to-transparent" />
        </div>
      </div>
    </div>
  );
}
