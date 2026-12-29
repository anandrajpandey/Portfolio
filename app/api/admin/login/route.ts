import { NextResponse } from "next/server";
import {
  createSessionToken,
  getSessionCookieOptions,
  isAdminAuthConfigured,
  verifyAdminPassword,
} from "@/lib/cms/auth";

export const runtime = "nodejs";

export async function POST(request: Request) {
  if (!isAdminAuthConfigured()) {
    return NextResponse.json(
      {
        error:
          "ADMIN_PASSWORD is not configured on the server. Add ADMIN_PASSWORD in your environment variables.",
      },
      { status: 503 },
    );
  }

  let body: { password?: string };
  try {
    body = (await request.json()) as { password?: string };
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON payload." },
      { status: 400 },
    );
  }

  const password = typeof body.password === "string" ? body.password : "";
  if (!verifyAdminPassword(password)) {
    return NextResponse.json(
      { error: "Invalid password." },
      { status: 401 },
    );
  }

  const token = createSessionToken();
  if (!token) {
    return NextResponse.json(
      { error: "Unable to create session." },
      { status: 500 },
    );
  }

  const res = NextResponse.json({ authenticated: true });
  res.cookies.set({
    ...getSessionCookieOptions(),
    value: token,
  });
  return res;
}
