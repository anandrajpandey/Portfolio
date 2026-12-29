import { NextResponse } from "next/server";
import {
  isAdminAuthConfigured,
  isAdminAuthenticated,
  isUsingDevDefaultPassword,
} from "@/lib/cms/auth";
import { getStorageStatus } from "@/lib/cms/storage";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const authenticated = await isAdminAuthenticated();
  return NextResponse.json({
    authenticated,
    authConfigured: isAdminAuthConfigured(),
    usingDevDefaultPassword: isUsingDevDefaultPassword(),
    storage: getStorageStatus(),
  });
}
