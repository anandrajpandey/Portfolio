import fs from "fs/promises";
import path from "path";
import { unstable_cache } from "next/cache";
import { getDefaultPortfolioContent } from "@/lib/cms/defaults";
import { getS3Config, s3GetObject, s3PutObject } from "@/lib/cms/s3-sigv4";
import type { PortfolioContent, StorageStatus } from "@/lib/cms/types";

export const PORTFOLIO_CACHE_TAG = "portfolio-content";

const LOCAL_DATA_DIR = path.join(process.cwd(), "data");
const LOCAL_CONTENT_FILE = path.join(LOCAL_DATA_DIR, "portfolio-content.json");
const LOCAL_RESUME_FILE = path.join(LOCAL_DATA_DIR, "resume.pdf");
const DEFAULT_PUBLIC_RESUME = path.join(
  process.cwd(),
  "public",
  "resume_aiml.pdf",
);

const S3_CONTENT_KEY = "content.json";
const S3_RESUME_KEY = "resume.pdf";

export function getStorageStatus(): StorageStatus {
  const s3 = getS3Config();
  if (s3) {
    return { mode: "s3", bucket: s3.bucket, region: s3.region };
  }
  return { mode: "local" };
}

function mergeWithDefaults(
  raw: Partial<PortfolioContent> | null | undefined,
): PortfolioContent {
  const defaults = getDefaultPortfolioContent();
  if (!raw || typeof raw !== "object") {
    return defaults;
  }

  return {
    profile: {
      ...defaults.profile,
      ...(raw.profile && typeof raw.profile === "object" ? raw.profile : {}),
    },
    navItems:
      Array.isArray(raw.navItems) && raw.navItems.length > 0
        ? raw.navItems
        : defaults.navItems,
    marqueeItemsTop: Array.isArray(raw.marqueeItemsTop)
      ? raw.marqueeItemsTop
      : defaults.marqueeItemsTop,
    marqueeItemsBottom: Array.isArray(raw.marqueeItemsBottom)
      ? raw.marqueeItemsBottom
      : defaults.marqueeItemsBottom,
    capabilities: Array.isArray(raw.capabilities)
      ? raw.capabilities
      : defaults.capabilities,
    workshopCategories: Array.isArray(raw.workshopCategories)
      ? raw.workshopCategories
      : defaults.workshopCategories,
    projects: Array.isArray(raw.projects) ? raw.projects : defaults.projects,
    journeyEntries: Array.isArray(raw.journeyEntries)
      ? raw.journeyEntries
      : defaults.journeyEntries,
    meta: {
      ...defaults.meta,
      ...(raw.meta && typeof raw.meta === "object" ? raw.meta : {}),
    },
  };
}

async function readPortfolioContentUncached(): Promise<PortfolioContent> {
  const s3 = getS3Config();

  if (s3) {
    try {
      const buf = await s3GetObject(s3, S3_CONTENT_KEY);
      if (buf) {
        const parsed = JSON.parse(buf.toString("utf8")) as Partial<PortfolioContent>;
        return mergeWithDefaults(parsed);
      }
    } catch (error) {
      console.error("[CMS] Failed reading content from S3, using defaults:", error);
    }
    return getDefaultPortfolioContent();
  }

  try {
    const raw = await fs.readFile(LOCAL_CONTENT_FILE, "utf8");
    const parsed = JSON.parse(raw) as Partial<PortfolioContent>;
    return mergeWithDefaults(parsed);
  } catch {
    return getDefaultPortfolioContent();
  }
}

const getCachedPortfolioContent = unstable_cache(
  readPortfolioContentUncached,
  ["portfolio-content-v1"],
  {
    revalidate: 60,
    tags: [PORTFOLIO_CACHE_TAG],
  },
);

export async function getPortfolioContent(
  options?: { bypassCache?: boolean },
): Promise<PortfolioContent> {
  if (options?.bypassCache) {
    return readPortfolioContentUncached();
  }
  return getCachedPortfolioContent();
}

export async function savePortfolioContent(
  input: PortfolioContent,
): Promise<PortfolioContent> {
  const normalized = mergeWithDefaults({
    ...input,
    meta: {
      ...input.meta,
      updatedAt: new Date().toISOString(),
    },
  });

  const payload = Buffer.from(JSON.stringify(normalized, null, 2), "utf8");
  const s3 = getS3Config();

  if (s3) {
    await s3PutObject(s3, S3_CONTENT_KEY, payload, "application/json; charset=utf-8");
  } else {
    await fs.mkdir(LOCAL_DATA_DIR, { recursive: true });
    await fs.writeFile(LOCAL_CONTENT_FILE, payload);
  }

  return normalized;
}

export async function resetPortfolioContent(): Promise<PortfolioContent> {
  const defaults = getDefaultPortfolioContent();
  return savePortfolioContent(defaults);
}

export async function saveResumePdf(
  pdfBuffer: Buffer,
  filename: string,
): Promise<PortfolioContent> {
  const safeName = filename
    .replace(/[^a-zA-Z0-9._-]/g, "_")
    .replace(/^_+/, "") || "resume.pdf";

  const s3 = getS3Config();
  if (s3) {
    await s3PutObject(s3, S3_RESUME_KEY, pdfBuffer, "application/pdf");
  } else {
    await fs.mkdir(LOCAL_DATA_DIR, { recursive: true });
    await fs.writeFile(LOCAL_RESUME_FILE, pdfBuffer);
  }

  const current = await readPortfolioContentUncached();
  const stamp = Date.now();
  const updated: PortfolioContent = {
    ...current,
    profile: {
      ...current.profile,
      resume: `/api/resume?v=${stamp}`,
    },
    meta: {
      ...current.meta,
      updatedAt: new Date(stamp).toISOString(),
      resumeFilename: safeName,
      resumeUpdatedAt: new Date(stamp).toISOString(),
    },
  };

  return savePortfolioContent(updated);
}

export async function getResumePdf(): Promise<{
  buffer: Buffer;
  filename: string;
} | null> {
  const content = await getPortfolioContent();
  const filename = content.meta.resumeFilename || "resume.pdf";
  const s3 = getS3Config();

  if (s3) {
    try {
      const buf = await s3GetObject(s3, S3_RESUME_KEY);
      if (buf && buf.length > 0) {
        return { buffer: buf, filename };
      }
    } catch (error) {
      console.error("[CMS] Failed reading resume from S3, falling back:", error);
    }
  } else {
    try {
      const buf = await fs.readFile(LOCAL_RESUME_FILE);
      if (buf.length > 0) {
        return { buffer: buf, filename };
      }
    } catch {
      // Fall through to bundled default resume
    }
  }

  try {
    const fallback = await fs.readFile(DEFAULT_PUBLIC_RESUME);
    return { buffer: fallback, filename: "resume_aiml.pdf" };
  } catch {
    return null;
  }
}
