import { desc, inArray } from "drizzle-orm";
import { db } from "@/db";
import { businessSettings, catalogProducts, wholesaleEnquiries, wholesaleEnquiryItems } from "@/db/schema";
import { defaultSettings, type EnquiryRecord, type ProductRecord, type SettingsRecord } from "@/lib/wholesale";

type ProductRow = typeof catalogProducts.$inferSelect;
type SettingsRow = typeof businessSettings.$inferSelect;

export function serializeProduct(row: ProductRow): ProductRecord {
  return { ...row, createdAt: row.createdAt.toISOString(), updatedAt: row.updatedAt.toISOString() };
}

export function serializeSettings(row: SettingsRow): SettingsRecord {
  return { ...row, updatedAt: row.updatedAt.toISOString() };
}

export async function getBusinessSettings() {
  const [row] = await db.select().from(businessSettings).limit(1);
  return row ? serializeSettings(row) : defaultSettings;
}

export async function listEnquiries(): Promise<EnquiryRecord[]> {
  const rows = await db.select().from(wholesaleEnquiries).orderBy(desc(wholesaleEnquiries.createdAt));
  if (!rows.length) return [];
  const items = await db.select().from(wholesaleEnquiryItems).where(inArray(wholesaleEnquiryItems.enquiryId, rows.map((row) => row.id)));
  return rows.map((row) => ({
    ...row,
    createdAt: row.createdAt.toISOString(),
    items: items.filter((item) => item.enquiryId === row.id).map((item) => ({
      id: item.id,
      productId: item.productId,
      productName: item.productName,
      category: item.category,
      quantity: item.quantity,
      unitPrice: item.unitPrice,
    })),
  }));
}
