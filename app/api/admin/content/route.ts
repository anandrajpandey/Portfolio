import { NextResponse } from "next/server";
import { revalidatePath, revalidateTag } from "next/cache";
import { isAdminAuthenticated } from "@/lib/cms/auth";
import {
  getPortfolioContent,
  getStorageStatus,
  PORTFOLIO_CACHE_TAG,
  savePortfolioContent,
} from "@/lib/cms/storage";
import type { PortfolioContent } from "@/lib/cms/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const authed = await isAdminAuthenticated();
  if (!authed) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const content = await getPortfolioContent({ bypassCache: true });
  return NextResponse.json({
    content,
    storage: getStorageStatus(),
  });
}

export async function PUT(request: Request) {
  const authed = await isAdminAuthenticated();
  if (!authed) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let body: PortfolioContent;
  try {
    body = (await request.json()) as PortfolioContent;
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON payload." },
      { status: 400 },
    );
  }

  if (!body || typeof body !== "object" || !body.profile) {
    return NextResponse.json(
      { error: "Missing portfolio content fields." },
      { status: 400 },
    );
  }

  try {
    const saved = await savePortfolioContent(body);
    revalidateTag(PORTFOLIO_CACHE_TAG, "max");
    revalidatePath("/", "layout");
    revalidatePath("/projects/[slug]", "page");
    revalidatePath("/sitemap.xml");
    revalidatePath("/llms.txt");
    revalidatePath("/llms-full.txt");

    return NextResponse.json({
      content: saved,
      storage: getStorageStatus(),
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to save content.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
