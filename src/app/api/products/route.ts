import { desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { catalogProducts } from "@/db/schema";
import { serializeProduct } from "@/lib/server-catalog";

export const dynamic = "force-dynamic";

export async function GET() {
  const rows = await db.select().from(catalogProducts).where(eq(catalogProducts.active, true))
    .orderBy(desc(catalogProducts.featured), desc(catalogProducts.createdAt));
  return Response.json(rows.map(serializeProduct), { headers: { "Cache-Control": "no-store" } });
}
