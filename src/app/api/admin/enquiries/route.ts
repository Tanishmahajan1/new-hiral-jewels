import { getAdminSession } from "@/lib/admin-auth";
import { listEnquiries } from "@/lib/server-catalog";

export const dynamic = "force-dynamic";

export async function GET() {
  if (!await getAdminSession()) return Response.json({ error: "Unauthorized" }, { status: 401 });
  return Response.json(await listEnquiries(), { headers: { "Cache-Control": "no-store" } });
}
