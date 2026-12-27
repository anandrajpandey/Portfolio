import { Preloader } from "@/components/motion/preloader";
import { StudioCursor } from "@/components/motion/studio-cursor";
import { ScrollProgressHud } from "@/components/motion/scroll-progress-hud";
import { AmbientAtmosphere } from "@/components/motion/ambient-atmosphere";
import { SectionDivider } from "@/components/motion/section-divider";
import { StudioNavbar } from "@/components/sections/studio-navbar";
import { HeroSection } from "@/components/sections/hero-section";
import { KineticMarquee } from "@/components/sections/kinetic-marquee";
import { WorkShowcase } from "@/components/sections/work-showcase";
import { CapabilitiesSection } from "@/components/sections/capabilities-section";
import { StackSection } from "@/components/sections/stack-section";
import { JourneySection } from "@/components/sections/journey-section";
import { ContactFooter } from "@/components/sections/contact-footer";

export default function HomePage() {
  return (
    <div className="relative min-h-screen bg-[#0A0A0B] text-studio-paper">
      <Preloader />
      <StudioCursor />
      <StudioNavbar />

      <main id="main-content">
        <HeroSection />

        {/* Continuous Uniform Dark Atmospheric Flow below the Hero */}
        <div className="relative overflow-x-clip bg-[#0A0A0B]">
          <AmbientAtmosphere />

          <KineticMarquee />
          <WorkShowcase />
          <SectionDivider />
          <CapabilitiesSection />
          <SectionDivider />
          <StackSection />
          <SectionDivider />
          <JourneySection />
          <SectionDivider />
          <ContactFooter />
        </div>
      </main>

      <ScrollProgressHud />
    </div>
  );
}
