import { NextResponse } from "next/server";
import { ADMIN_COOKIE, adminCookieOptions, createAdminSession, hasAdminAccount, verifyAdminCredentials } from "@/lib/admin-auth";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";
const noStore = { "Cache-Control": "no-store, max-age=0" };

export async function POST(request: Request) {
  if (!process.env.DATABASE_URL) {
    return NextResponse.json({ error: "DATABASE_URL is missing. Add it with Builds + Functions scope and redeploy.", code: "ADMIN_CONFIG_MISSING" }, { status: 503, headers: noStore });
  }
  if (!await hasAdminAccount()) {
    return NextResponse.json({
      error: "No owner account is configured. Run the local setup or set ADMIN_EMAIL and ADMIN_PASSWORD, then redeploy to seed the owner.",
      code: "ADMIN_CONFIG_MISSING",
    }, { status: 503, headers: noStore });
  }

  const body = await request.json().catch(() => ({})) as { email?: string; password?: string };
  if (!await verifyAdminCredentials(body.email ?? "", body.password ?? "")) {
    return NextResponse.json({ error: "Incorrect email or password.", code: "INVALID_CREDENTIALS" }, { status: 401, headers: noStore });
  }

  try {
    const session = await createAdminSession();
    const response = NextResponse.json({ ok: true }, { headers: noStore });
    response.cookies.set(ADMIN_COOKIE, session.token, { ...adminCookieOptions, expires: session.expiresAt });
    return response;
  } catch (error) {
    console.error("Admin session creation failed:", error instanceof Error ? error.message : "Unknown error");
    return NextResponse.json({ error: "Your secure session could not be created. Check the database connection and latest migrations.", code: "SESSION_STORE_UNAVAILABLE" }, { status: 503, headers: noStore });
  }
}
