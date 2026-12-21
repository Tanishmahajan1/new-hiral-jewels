import { readFile } from "node:fs/promises";
import { randomBytes, scryptSync } from "node:crypto";
import { Pool } from "pg";
import { config as loadEnv } from "dotenv";

loadEnv({ path: ".env.local", quiet: true });
loadEnv({ path: ".env", quiet: true });

if (!process.env.DATABASE_URL) {
  console.error("DATABASE_URL is missing. Add it to .env.local or Netlify with Builds + Functions scope.");
  process.exit(1);
}

const pool = new Pool({ connectionString: process.env.DATABASE_URL, max: 1, connectionTimeoutMillis: 15_000 });
try {
  const sql = await readFile(new URL("./seed.sql", import.meta.url), "utf8");
  await pool.query(sql);
  console.log("Database seed checked. Existing catalog data was not overwritten.");

  if (process.env.ADMIN_EMAIL && process.env.ADMIN_PASSWORD) {
    if (process.env.ADMIN_PASSWORD.length < 12) throw new Error("ADMIN_PASSWORD must contain at least 12 characters.");
    const email = process.env.ADMIN_EMAIL.trim().toLowerCase();
    const salt = randomBytes(16).toString("hex");
    const hash = scryptSync(process.env.ADMIN_PASSWORD, salt, 64).toString("hex");
    await pool.query(
      `INSERT INTO admin_users (email,password_hash) VALUES ($1,$2)
       ON CONFLICT (email) DO UPDATE SET password_hash=EXCLUDED.password_hash,updated_at=now()`,
      [email, `scrypt$${salt}$${hash}`],
    );
    console.log("Owner account seeded/updated with a scrypt password hash.");
  } else {
    console.log("Admin env not present; the existing database owner account was retained.");
  }
} finally {
  await pool.end();
}
