import { getStore, type GetStoreOptions, type Store } from "@netlify/blobs";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

const contentTypes: Record<string, string> = { jpg: "image/jpeg", png: "image/png", webp: "image/webp" };

export function usingNetlifyBlobs() {
  return process.env.NETLIFY === "true" || Boolean(process.env.NETLIFY_BLOBS_CONTEXT) || Boolean(process.env.NETLIFY_SITE_ID && process.env.NETLIFY_BLOBS_TOKEN);
}

function getImageStore(): Store {
  // Initialize inside the request handler so Netlify can inject its runtime context.
  const deployContext = (process.env.CONTEXT ?? "production").toLowerCase().replace(/[^a-z0-9-]/g, "-");
  const name = `hiral-images-${deployContext}`.slice(0, 64);
  const options: GetStoreOptions = {
    name,
    consistency: "strong",
    region: (process.env.NETLIFY_BLOBS_REGION ?? "ap-southeast-1") as GetStoreOptions["region"],
  };
  // Automatic context is preferred. Explicit credentials are an optional fallback.
  if (process.env.NETLIFY_SITE_ID && process.env.NETLIFY_BLOBS_TOKEN) {
    options.siteID = process.env.NETLIFY_SITE_ID;
    options.token = process.env.NETLIFY_BLOBS_TOKEN;
  }
  return getStore(options);
}

export async function saveProductImage(filename: string, file: Blob, contentType: string) {
  if (usingNetlifyBlobs()) {
    await getImageStore().set(filename, file, { metadata: { contentType }, onlyIfNew: true });
    return;
  }
  const directory = path.join(process.cwd(), "data", "uploads");
  await mkdir(directory, { recursive: true });
  await writeFile(path.join(directory, filename), Buffer.from(await file.arrayBuffer()), { flag: "wx" });
}

export async function readProductImage(filename: string): Promise<{ body: BodyInit; contentType: string } | null> {
  const extension = filename.split(".").pop() ?? "";
  const fallbackType = contentTypes[extension] ?? "application/octet-stream";
  if (usingNetlifyBlobs()) {
    const entry = await getImageStore().getWithMetadata(filename, { type: "arrayBuffer", consistency: "strong" });
    if (!entry?.data) return null;
    return { body: entry.data, contentType: String(entry.metadata.contentType ?? fallbackType) };
  }
  try {
    const body = await readFile(path.join(process.cwd(), "data", "uploads", filename));
    return { body, contentType: fallbackType };
  } catch {
    return null;
  }
}
