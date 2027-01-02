import { getPortfolioContent } from "@/lib/cms/storage";
import { buildHomeJsonLd } from "@/lib/seo/json-ld";
import { JsonLd } from "@/components/seo/json-ld";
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

export const revalidate = 60;

export default async function HomePage() {
  const content = await getPortfolioContent();
  const structuredData = buildHomeJsonLd(content);

  return (
    <div className="relative min-h-screen bg-[#0A0A0B] text-studio-paper">
      <JsonLd data={structuredData} />
      <Preloader />
      <StudioCursor />
      <StudioNavbar
        profileData={content.profile}
        navItemsData={content.navItems}
      />

      <main id="main-content">
        <HeroSection
          profileData={content.profile}
          projectCount={content.projects.length}
        />

        {/* Continuous Uniform Dark Atmospheric Flow below the Hero */}
        <div className="relative overflow-x-clip bg-[#0A0A0B]">
          <AmbientAtmosphere />

          <KineticMarquee
            itemsTop={content.marqueeItemsTop}
            itemsBottom={content.marqueeItemsBottom}
          />
          <WorkShowcase projectsData={content.projects} />
          <SectionDivider />
          <CapabilitiesSection
            capabilitiesData={content.capabilities}
            projectCount={content.projects.length}
          />
          <SectionDivider />
          <StackSection categoriesData={content.workshopCategories} />
          <SectionDivider />
          <JourneySection entriesData={content.journeyEntries} />
          <SectionDivider />
          <ContactFooter profileData={content.profile} />
        </div>
      </main>

      <ScrollProgressHud />
    </div>
  );
}
