import { desc, eq } from "drizzle-orm";
import WholesaleStorefront from "@/components/wholesale-storefront";
import { db } from "@/db";
import { catalogProducts } from "@/db/schema";
import { getBusinessSettings, serializeProduct } from "@/lib/server-catalog";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [rows, settings] = await Promise.all([
    db.select().from(catalogProducts).where(eq(catalogProducts.active, true))
      .orderBy(desc(catalogProducts.featured), desc(catalogProducts.createdAt)),
    getBusinessSettings(),
  ]);
  return <WholesaleStorefront products={rows.map(serializeProduct)} settings={settings} />;
}
