import { NextResponse } from "next/server";
import { revalidatePath, revalidateTag } from "next/cache";
import { isAdminAuthenticated } from "@/lib/cms/auth";
import {
  getStorageStatus,
  PORTFOLIO_CACHE_TAG,
  saveResumePdf,
} from "@/lib/cms/storage";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MAX_PDF_BYTES = 10 * 1024 * 1024; // 10 MB

export async function POST(request: Request) {
  const authed = await isAdminAuthenticated();
  if (!authed) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json(
      { error: "Expected multipart/form-data upload." },
      { status: 400 },
    );
  }

  const file = formData.get("file");
  if (!file || !(file instanceof File)) {
    return NextResponse.json(
      { error: "No PDF file provided." },
      { status: 400 },
    );
  }

  if (file.size === 0) {
    return NextResponse.json(
      { error: "Uploaded file is empty." },
      { status: 400 },
    );
  }

  if (file.size > MAX_PDF_BYTES) {
    return NextResponse.json(
      { error: "PDF exceeds maximum allowed size of 10 MB." },
      { status: 413 },
    );
  }

  const buffer = Buffer.from(await file.arrayBuffer());
  const header = buffer.subarray(0, 5).toString("ascii");
  if (header !== "%PDF-") {
    return NextResponse.json(
      { error: "Only valid PDF files are allowed." },
      { status: 400 },
    );
  }

  try {
    const content = await saveResumePdf(buffer, file.name || "resume.pdf");
    revalidateTag(PORTFOLIO_CACHE_TAG, "max");
    revalidatePath("/", "layout");

    return NextResponse.json({
      content,
      storage: getStorageStatus(),
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to store resume PDF.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
