import { NextResponse } from "next/server";
import { getResumePdf } from "@/lib/cms/storage";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const result = await getResumePdf();
  if (!result) {
    return NextResponse.json({ error: "Resume not found." }, { status: 404 });
  }

  return new NextResponse(new Uint8Array(result.buffer), {
    status: 200,
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `inline; filename="${result.filename}"`,
      "Cache-Control": "public, max-age=60, must-revalidate",
    },
  });
}
