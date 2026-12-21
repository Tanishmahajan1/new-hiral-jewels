import "@/lib/runtime-env";
import { createHash, randomBytes, scryptSync, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { and, eq, gt } from "drizzle-orm";
import { adminSessions, adminUsers } from "@/db/schema";

export const ADMIN_COOKIE = "hiral_owner_session";
const SESSION_MS = 12 * 60 * 60 * 1000;
const hashToken = (token: string) => createHash("sha256").update(token).digest("hex");

function secureCompare(actual: string, expected: string) {
  const a = Buffer.from(actual);
  const b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a, b);
}

function verifyPassword(password: string, stored: string) {
  const [algorithm, salt, expectedHex] = stored.split("$");
  if (algorithm !== "scrypt" || !salt || !expectedHex) return false;
  const expected = Buffer.from(expectedHex, "hex");
  if (!expected.length) return false;
  const actual = scryptSync(password, salt, expected.length);
  return timingSafeEqual(actual, expected);
}

export async function hasAdminAccount() {
  if (process.env.ADMIN_EMAIL && process.env.ADMIN_PASSWORD) return true;
  try {
    const { db } = await import("@/db");
    const [owner] = await db.select({ id: adminUsers.id }).from(adminUsers).limit(1);
    return Boolean(owner);
  } catch {
    return false;
  }
}

export async function verifyAdminCredentials(email: string, password: string) {
  const normalized = email.trim().toLowerCase();
  try {
    const { db } = await import("@/db");
    const [owner] = await db.select({ passwordHash: adminUsers.passwordHash }).from(adminUsers)
      .where(eq(adminUsers.email, normalized)).limit(1);
    if (owner) return verifyPassword(password, owner.passwordHash);
  } catch (error) {
    // Fail closed if the owner database cannot be reached.
    console.error("Owner credential lookup failed:", error instanceof Error ? error.message : "Unknown error");
    return false;
  }

  // Environment credentials are a bootstrap fallback before the first owner is seeded.
  const expectedEmail = (process.env.ADMIN_EMAIL ?? "").trim().toLowerCase();
  const expectedPassword = process.env.ADMIN_PASSWORD ?? "";
  return Boolean(expectedEmail && expectedPassword) && secureCompare(normalized, expectedEmail) && secureCompare(password, expectedPassword);
}

export async function createAdminSession() {
  const { db } = await import("@/db");
  const token = randomBytes(32).toString("base64url");
  const expiresAt = new Date(Date.now() + SESSION_MS);
  await db.insert(adminSessions).values({ tokenHash: hashToken(token), expiresAt });
  return { token, expiresAt };
}

export async function getAdminSession() {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(ADMIN_COOKIE)?.value;
    if (!token) return null;
    const { db } = await import("@/db");
    const [session] = await db.select({ id: adminSessions.id }).from(adminSessions)
      .where(and(eq(adminSessions.tokenHash, hashToken(token)), gt(adminSessions.expiresAt, new Date()))).limit(1);
    return session ? { email: process.env.ADMIN_EMAIL ?? "Owner" } : null;
  } catch (error) {
    console.error("Admin session lookup failed:", error instanceof Error ? error.message : "Unknown error");
    return null;
  }
}

export async function destroyAdminSession() {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(ADMIN_COOKIE)?.value;
    if (token) {
      const { db } = await import("@/db");
      await db.delete(adminSessions).where(eq(adminSessions.tokenHash, hashToken(token)));
    }
  } catch (error) {
    console.error("Admin session cleanup failed:", error instanceof Error ? error.message : "Unknown error");
  }
}

export const adminCookieOptions = {
  httpOnly: true,
  sameSite: "strict" as const,
  secure: process.env.NODE_ENV === "production",
  path: "/",
  maxAge: SESSION_MS / 1000,
};
