import type { Metadata } from "next";
import { desc } from "drizzle-orm";
import { redirect } from "next/navigation";
import AdminDashboard from "@/components/admin-dashboard";
import { db } from "@/db";
import { catalogProducts } from "@/db/schema";
import { getAdminSession } from "@/lib/admin-auth";
import { getBusinessSettings, listEnquiries, serializeProduct } from "@/lib/server-catalog";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Owner Dashboard | Hiral Jewels", robots: { index: false, follow: false, nocache: true } };

export default async function AdminPage() {
  const session = await getAdminSession();
  if (!session) redirect("/admin-login");
  const [products, enquiries, settings] = await Promise.all([
    db.select().from(catalogProducts).orderBy(desc(catalogProducts.createdAt)),
    listEnquiries(),
    getBusinessSettings(),
  ]);
  return <AdminDashboard initialProducts={products.map(serializeProduct)} initialEnquiries={enquiries} initialSettings={settings} />;
}
