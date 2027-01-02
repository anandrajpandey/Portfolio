import { NextResponse } from "next/server";
import { revalidatePath, revalidateTag } from "next/cache";
import { isAdminAuthenticated } from "@/lib/cms/auth";
import {
  getStorageStatus,
  PORTFOLIO_CACHE_TAG,
  resetPortfolioContent,
} from "@/lib/cms/storage";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST() {
  const authed = await isAdminAuthenticated();
  if (!authed) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const content = await resetPortfolioContent();
    revalidateTag(PORTFOLIO_CACHE_TAG, "max");
    revalidatePath("/", "layout");
    revalidatePath("/projects/[slug]", "page");
    revalidatePath("/sitemap.xml");
    revalidatePath("/llms.txt");
    revalidatePath("/llms-full.txt");

    return NextResponse.json({
      content,
      storage: getStorageStatus(),
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to reset content.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
