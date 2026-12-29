import type { CapabilityItem, NavItem } from "@/lib/data/profile";
import type { ProjectCaseStudy } from "@/lib/data/projects";
import type { WorkshopCategory } from "@/lib/data/workshop";
import type { JourneyEntry } from "@/lib/data/journey";

export interface ProfileData {
  name: string;
  shortName: string;
  role: string;
  headlineSupport: string;
  location: string;
  email: string;
  phone: string;
  github: string;
  linkedin: string;
  resume: string;
  certificationShort: string;
  availability: string;
}

export interface PortfolioMeta {
  updatedAt: string;
  resumeFilename?: string;
  resumeUpdatedAt?: string;
}

export interface PortfolioContent {
  profile: ProfileData;
  navItems: NavItem[];
  marqueeItemsTop: string[];
  marqueeItemsBottom: string[];
  capabilities: CapabilityItem[];
  workshopCategories: WorkshopCategory[];
  projects: ProjectCaseStudy[];
  journeyEntries: JourneyEntry[];
  meta: PortfolioMeta;
}

export interface StorageStatus {
  mode: "s3" | "local";
  bucket?: string;
  region?: string;
}
