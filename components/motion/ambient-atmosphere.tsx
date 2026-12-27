/**
 * Ambient atmospheric continuity layer running seamlessly behind all lower sections.
 * Uses pure GPU-composited radial mist pools + subtle micro-grain (zero JS loop).
 */
export function AmbientAtmosphere() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
    >
      {/* Subtle filmic micro-grain */}
      <div className="ambient-film-grain absolute inset-0 opacity-45" />

      {/* Warm amber mist pool drifting gently near upper-right Selected Work transition */}
      <div className="animate-mist-a absolute -right-40 top-[4%] h-[560px] w-[560px] rounded-full bg-[radial-gradient(circle,rgba(255,77,0,0.085)_0%,rgba(255,140,66,0.03)_42%,transparent_72%)]" />

      {/* Soft cool-obsidian volumetric haze mid-left near Capabilities */}
      <div className="animate-mist-b absolute -left-48 top-[30%] h-[640px] w-[640px] rounded-full bg-[radial-gradient(circle,rgba(255,77,0,0.075)_0%,rgba(140,140,156,0.03)_45%,transparent_72%)]" />

      {/* Warm atmospheric pocket near Stack -> Journey transition */}
      <div className="animate-mist-a absolute right-[-12%] top-[58%] h-[600px] w-[600px] rounded-full bg-[radial-gradient(circle,rgba(255,77,0,0.07)_0%,rgba(255,140,66,0.025)_44%,transparent_72%)]" />

      {/* Deep smoky lower mist feeding cleanly into the Contact horizon glow */}
      <div className="animate-mist-b absolute left-[12%] top-[82%] h-[520px] w-[520px] rounded-full bg-[radial-gradient(circle,rgba(255,77,0,0.06)_0%,transparent_70%)]" />
    </div>
  );
}
