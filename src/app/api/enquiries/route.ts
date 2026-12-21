import { and, eq, inArray } from "drizzle-orm";
import { db } from "@/db";
import { catalogProducts, wholesaleEnquiries, wholesaleEnquiryItems } from "@/db/schema";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const body = await request.json() as Record<string, unknown>;
    const customerName = String(body.customerName ?? "").trim();
    const email = String(body.email ?? "").trim().toLowerCase();
    const phone = String(body.phone ?? "").trim();
    if (customerName.length < 2 || !phone || !/^\S+@\S+\.\S+$/.test(email)) {
      return Response.json({ error: "Please provide your name, a valid email and phone number." }, { status: 400 });
    }
    const incoming = Array.isArray(body.items) ? body.items.slice(0, 50) as Record<string, unknown>[] : [];
    const ids = incoming.map((item) => Number(item.productId)).filter(Number.isInteger);
    const products = ids.length ? await db.select().from(catalogProducts).where(and(eq(catalogProducts.active, true), inArray(catalogProducts.id, ids))) : [];
    const items = incoming.map((item) => {
      const product = products.find((entry) => entry.id === Number(item.productId));
      const quantity = Number(item.quantity);
      if (!product || !Number.isInteger(quantity) || quantity < product.moq || quantity > 100000) {
        throw new Error("One or more enquiry items are invalid or below their MOQ.");
      }
      return { productId: product.id, productName: product.name, category: product.category, quantity, unitPrice: product.price };
    });
    const enquiryNumber = `HJW-${Date.now().toString().slice(-8)}-${Math.floor(10 + Math.random() * 90)}`;
    const enquiry = await db.transaction(async (tx) => {
      const [created] = await tx.insert(wholesaleEnquiries).values({
        enquiryNumber, customerName: customerName.slice(0, 120), email: email.slice(0, 180), phone: phone.slice(0, 32),
        businessName: String(body.businessName ?? "").trim().slice(0, 160) || null,
        city: String(body.city ?? "").trim().slice(0, 100) || null,
        message: String(body.message ?? "").trim().slice(0, 3000) || null,
      }).returning({ id: wholesaleEnquiries.id, enquiryNumber: wholesaleEnquiries.enquiryNumber });
      if (items.length) await tx.insert(wholesaleEnquiryItems).values(items.map((item) => ({ ...item, enquiryId: created.id })));
      return created;
    });
    return Response.json({ ok: true, enquiry }, { status: 201 });
  } catch (error) {
    return Response.json({ error: error instanceof Error ? error.message : "We could not send your enquiry. Please try again." }, { status: 400 });
  }
}
