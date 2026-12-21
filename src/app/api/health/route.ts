import "@/lib/runtime-env";
import { sql } from "drizzle-orm";
import { adminUsers } from "@/db/schema";
import { usingNetlifyBlobs } from "@/lib/image-storage";

export const dynamic = "force-dynamic";

export async function GET() {
  const diagnostics = {
    adminConfigured: Boolean(process.env.ADMIN_EMAIL && process.env.ADMIN_PASSWORD),
    databaseConfigured: Boolean(process.env.DATABASE_URL),
    imageStorage: usingNetlifyBlobs() ? "netlify-blobs" : "local-disk",
  };
  try {
    const { db } = await import("@/db");
    await db.execute(sql`select 1`);
    const [owner] = await db.select({ id: adminUsers.id }).from(adminUsers).limit(1);
    diagnostics.adminConfigured = diagnostics.adminConfigured || Boolean(owner);
    return Response.json({ ok: true, database: "connected", ...diagnostics }, { headers: { "Cache-Control": "no-store" } });
  } catch {
    return Response.json({ ok: false, database: "unavailable", ...diagnostics }, { status: 500, headers: { "Cache-Control": "no-store" } });
  }
}
