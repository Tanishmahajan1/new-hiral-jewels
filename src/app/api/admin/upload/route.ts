import { randomUUID } from "node:crypto";
import { getAdminSession } from "@/lib/admin-auth";
import { saveProductImage, usingNetlifyBlobs } from "@/lib/image-storage";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";
const extensions: Record<string, string> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" };

export async function POST(request: Request) {
  if (!await getAdminSession()) return Response.json({ error: "Unauthorized" }, { status: 401 });
  try {
    const form = await request.formData();
    const file = form.get("file");
    if (!(file instanceof File)) return Response.json({ error: "Please choose an image." }, { status: 400 });
    const extension = extensions[file.type];
    if (!extension) return Response.json({ error: "Only JPG, PNG and WebP images are allowed." }, { status: 400 });
    if (file.size > 5 * 1024 * 1024) return Response.json({ error: "Image must be smaller than 5 MB." }, { status: 400 });
    const filename = `${randomUUID()}.${extension}`;
    await saveProductImage(filename, file, file.type);
    return Response.json({ url: `/api/images/${filename}`, storage: usingNetlifyBlobs() ? "netlify-blobs" : "local-disk" }, { status: 201 });
  } catch (error) {
    console.error("Product image upload failed:", error instanceof Error ? error.message : "Unknown error");
    return Response.json({ error: usingNetlifyBlobs() ? "Netlify image storage could not save the file. Check Blobs configuration and try again." : "Image upload failed. Please try again." }, { status: 500 });
  }
}
