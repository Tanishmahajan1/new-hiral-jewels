import { eq } from "drizzle-orm";
import { db } from "@/db";
import { catalogProducts } from "@/db/schema";
import { getAdminSession } from "@/lib/admin-auth";
import { serializeProduct } from "@/lib/server-catalog";
import { validateProduct } from "@/lib/wholesale";

export const dynamic = "force-dynamic";
type Context = { params: Promise<{ id: string }> };

export async function PUT(request: Request, context: Context) {
  if (!await getAdminSession()) return Response.json({ error: "Unauthorized" }, { status: 401 });
  const id = Number((await context.params).id);
  if (!Number.isInteger(id)) return Response.json({ error: "Invalid product." }, { status: 400 });
  try {
    const values = validateProduct(await request.json() as Record<string, unknown>);
    const [row] = await db.update(catalogProducts).set({ ...values, updatedAt: new Date() }).where(eq(catalogProducts.id, id)).returning();
    if (!row) return Response.json({ error: "Product not found." }, { status: 404 });
    return Response.json(serializeProduct(row));
  } catch (error) {
    return Response.json({ error: error instanceof Error ? error.message : "Could not update product." }, { status: 400 });
  }
}

export async function DELETE(_request: Request, context: Context) {
  if (!await getAdminSession()) return Response.json({ error: "Unauthorized" }, { status: 401 });
  const id = Number((await context.params).id);
  const [row] = await db.delete(catalogProducts).where(eq(catalogProducts.id, id)).returning({ id: catalogProducts.id });
  if (!row) return Response.json({ error: "Product not found." }, { status: 404 });
  return Response.json({ ok: true });
}
