import { db } from "@/db";
import { businessSettings } from "@/db/schema";
import { getAdminSession } from "@/lib/admin-auth";
import { serializeSettings } from "@/lib/server-catalog";

export const dynamic = "force-dynamic";

const textFields = ["businessName", "phone", "email", "whatsapp", "address", "hours", "announcement", "heroEyebrow", "heroTitle", "heroItalic", "heroDescription", "aboutTitle", "aboutText"] as const;
const longFields = new Set<string>(["heroDescription", "aboutText"]);
const socialFields = { instagramUrl: "Instagram", facebookUrl: "Facebook", youtubeUrl: "YouTube" } as const;
type SocialField = keyof typeof socialFields;

class ValidationError extends Error {}

function cleanSocialUrl(value: unknown, label: string) {
  const raw = String(value ?? "").trim();
  if (!raw) return ""; // An empty link hides that logo on the public website.
  if (raw.length > 300) throw new ValidationError(`${label} link is too long (maximum 300 characters).`);
  let url: URL;
  try {
    url = new URL(raw);
  } catch {
    throw new ValidationError(`${label} link is not valid. Paste the full address starting with https://`);
  }
  if (url.protocol !== "https:") throw new ValidationError(`${label} link must start with https://`);
  return url.toString();
}

export async function PUT(request: Request) {
  if (!await getAdminSession()) return Response.json({ error: "Unauthorized" }, { status: 401 });
  try {
    const body = await request.json() as Record<string, unknown>;
    const values = Object.fromEntries(textFields.map((field) => [field, String(body[field] ?? "").trim()])) as Record<typeof textFields[number], string>;
    if (!values.businessName || !values.phone || !values.address || !/^\S+@\S+\.\S+$/.test(values.email)) {
      throw new ValidationError("Business name, phone, address and a valid email are required.");
    }
    for (const field of textFields) values[field] = values[field].slice(0, longFields.has(field) ? 3000 : 240);

    // Only touch a social link when the request actually includes it,
    // so an older client can never blank the stored links by accident.
    const social: Partial<Record<SocialField, string>> = {};
    for (const field of Object.keys(socialFields) as SocialField[]) {
      if (field in body) social[field] = cleanSocialUrl(body[field], socialFields[field]);
    }

    const [row] = await db.insert(businessSettings).values({ id: 1, ...values, ...social }).onConflictDoUpdate({
      target: businessSettings.id, set: { ...values, ...social, updatedAt: new Date() },
    }).returning();
    return Response.json(serializeSettings(row));
  } catch (error) {
    if (error instanceof ValidationError) return Response.json({ error: error.message }, { status: 400 });
    console.error("Saving business settings failed:", error instanceof Error ? error.message : "Unknown error");
    return Response.json({ error: "Could not save business settings." }, { status: 500 });
  }
}
