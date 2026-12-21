import { readProductImage } from "@/lib/image-storage";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function GET(_request: Request, context: { params: Promise<{ filename: string }> }) {
  const filename = (await context.params).filename;
  if (!/^[a-f0-9-]+\.(jpg|png|webp)$/.test(filename)) {
    return Response.json({ error: "Image not found." }, { status: 404 });
  }
  try {
    const image = await readProductImage(filename);
    if (!image) return Response.json({ error: "Image not found." }, { status: 404 });
    return new Response(image.body, {
      headers: { "Content-Type": image.contentType, "Cache-Control": "public, max-age=31536000, immutable", "X-Content-Type-Options": "nosniff" },
    });
  } catch (error) {
    console.error("Product image read failed:", error instanceof Error ? error.message : "Unknown error");
    return Response.json({ error: "Image storage is temporarily unavailable." }, { status: 503 });
  }
}
