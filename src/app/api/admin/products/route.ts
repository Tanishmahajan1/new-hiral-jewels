import { desc } from "drizzle-orm";
import { db } from "@/db";
import { catalogProducts } from "@/db/schema";
import { getAdminSession } from "@/lib/admin-auth";
import { serializeProduct } from "@/lib/server-catalog";
import { validateProduct } from "@/lib/wholesale";

export const dynamic = "force-dynamic";

export async function GET() {
  if (!await getAdminSession()) return Response.json({ error: "Unauthorized" }, { status: 401 });
  const rows = await db.select().from(catalogProducts).orderBy(desc(catalogProducts.createdAt));
  return Response.json(rows.map(serializeProduct), { headers: { "Cache-Control": "no-store" } });
}

export async function POST(request: Request) {
  if (!await getAdminSession()) return Response.json({ error: "Unauthorized" }, { status: 401 });
  try {
    const values = validateProduct(await request.json() as Record<string, unknown>);
    const [row] = await db.insert(catalogProducts).values(values).returning();
    return Response.json(serializeProduct(row), { status: 201 });
  } catch (error) {
    return Response.json({ error: error instanceof Error ? error.message : "Could not add product." }, { status: 400 });
  }
}
