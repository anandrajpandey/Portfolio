import {
  capabilities as defaultCapabilities,
  marqueeItemsBottom as defaultMarqueeBottom,
  marqueeItemsTop as defaultMarqueeTop,
  navItems as defaultNavItems,
  profile as defaultProfile,
} from "@/lib/data/profile";
import { projects as defaultProjects } from "@/lib/data/projects";
import { workshopCategories as defaultWorkshopCategories } from "@/lib/data/workshop";
import { journeyEntries as defaultJourneyEntries } from "@/lib/data/journey";
import type { PortfolioContent } from "@/lib/cms/types";

export function getDefaultPortfolioContent(): PortfolioContent {
  return {
    profile: { ...defaultProfile },
    navItems: defaultNavItems.map((item) => ({ ...item })),
    marqueeItemsTop: [...defaultMarqueeTop],
    marqueeItemsBottom: [...defaultMarqueeBottom],
    capabilities: defaultCapabilities.map((c) => ({
      ...c,
      deliverables: [...c.deliverables],
      stack: [...c.stack],
    })),
    workshopCategories: defaultWorkshopCategories.map((cat) => ({
      ...cat,
      items: cat.items.map((item) => ({ ...item })),
    })),
    projects: defaultProjects.map((p) => ({
      ...p,
      architectureNodes: p.architectureNodes.map((n) => ({ ...n })),
      architectureEdges: p.architectureEdges.map((e) => ({ ...e })),
      challenges: [...p.challenges],
      stack: [...p.stack],
    })),
    journeyEntries: defaultJourneyEntries.map((j) => ({
      ...j,
      details: [...j.details],
    })),
    meta: {
      updatedAt: new Date(0).toISOString(),
      resumeFilename: "resume_aiml.pdf",
    },
  };
}
