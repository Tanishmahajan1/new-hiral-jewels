import { eq } from "drizzle-orm";
import { db } from "@/db";
import { wholesaleEnquiries } from "@/db/schema";
import { getAdminSession } from "@/lib/admin-auth";

export const dynamic = "force-dynamic";
const statuses = ["New", "Contacted", "Quoted", "Closed"];

export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
  if (!await getAdminSession()) return Response.json({ error: "Unauthorized" }, { status: 401 });
  const { status } = await request.json() as { status?: string };
  if (!status || !statuses.includes(status)) return Response.json({ error: "Invalid status." }, { status: 400 });
  const id = (await context.params).id;
  const [row] = await db.update(wholesaleEnquiries).set({ status }).where(eq(wholesaleEnquiries.id, id)).returning({ id: wholesaleEnquiries.id, status: wholesaleEnquiries.status });
  if (!row) return Response.json({ error: "Enquiry not found." }, { status: 404 });
  return Response.json(row);
}
