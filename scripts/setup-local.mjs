import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import path from "node:path";
import readline from "node:readline/promises";
import { config as loadEnv, parse as parseEnv } from "dotenv";

const root = fileURLToPath(new URL("../", import.meta.url));
const envPath = path.join(root, ".env.local");
const baseEnvPath = path.join(root, ".env");
const force = process.argv.includes("--force");
const noStart = process.argv.includes("--no-start");
const noInstall = process.argv.includes("--no-install");
const npm = process.platform === "win32" ? "npm.cmd" : "npm";
const npx = process.platform === "win32" ? "npx.cmd" : "npx";

// Local persistent values have priority; the base file only supplies defaults.
loadEnv({ path: envPath, quiet: true });
loadEnv({ path: baseEnvPath, quiet: true });

function run(command, args, server = false) {
  console.log(`\n> ${command} ${args.join(" ")}`);
  const result = spawnSync(command, args, { cwd: root, env: process.env, stdio: "inherit" });
  if (result.error) throw result.error;
  if (result.status !== 0 && !(server && result.signal === "SIGINT")) {
    throw new Error(`${command} failed with exit code ${result.status ?? result.signal}.`);
  }
}

async function ask(question) {
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
  try { return await rl.question(question); } finally { rl.close(); }
}

try {
  const major = Number(process.versions.node.split(".")[0]);
  if (major < 20) throw new Error("Node.js 22 LTS is required. Install it from https://nodejs.org and reopen the terminal.");
  console.log("\n=== Hiral Jewels — Local Setup ===");

  if (!noInstall) run(npm, ["install"]);

  if (existsSync(envPath) && !force) {
    console.log("Existing .env.local found — using its current values. Use --force to replace them.");
  } else {
    const previous = existsSync(envPath)
      ? parseEnv(readFileSync(envPath))
      : existsSync(baseEnvPath) ? parseEnv(readFileSync(baseEnvPath)) : {};
    const databaseUrl = (await ask(`PostgreSQL DATABASE_URL [${previous.DATABASE_URL || "postgresql://postgres:postgres@127.0.0.1:5432/app_db"}]: `)).trim() || previous.DATABASE_URL || "postgresql://postgres:postgres@127.0.0.1:5432/app_db";
    const adminEmail = (await ask(`Admin email [${previous.ADMIN_EMAIL || "owner@hiraljewels.com"}]: `)).trim() || previous.ADMIN_EMAIL || "owner@hiraljewels.com";
    let adminPassword = "";
    while (adminPassword.length < 12) {
      adminPassword = await ask("New admin password (minimum 12 characters): ");
      if (adminPassword.length < 12) console.log("Please use at least 12 characters.");
    }
    const siteUrl = (await ask("Local site URL [http://localhost:3000]: ")).trim() || "http://localhost:3000";
    const content = [
      `DATABASE_URL=${JSON.stringify(databaseUrl)}`,
      `ADMIN_EMAIL=${JSON.stringify(adminEmail)}`,
      `ADMIN_PASSWORD=${JSON.stringify(adminPassword)}`,
      `NEXT_PUBLIC_SITE_URL=${JSON.stringify(siteUrl)}`,
      "DB_POOL_MAX=5",
      "",
    ].join("\n");
    writeFileSync(envPath, content, { mode: 0o600 });
    process.env.DATABASE_URL = databaseUrl;
    process.env.ADMIN_EMAIL = adminEmail;
    process.env.ADMIN_PASSWORD = adminPassword;
    process.env.NEXT_PUBLIC_SITE_URL = siteUrl;
    console.log("Private .env.local created. It is excluded from Git by .gitignore.");
  }

  if (!process.env.DATABASE_URL || !process.env.ADMIN_EMAIL || !process.env.ADMIN_PASSWORD) {
    throw new Error("DATABASE_URL, ADMIN_EMAIL and ADMIN_PASSWORD must be configured in .env.local.");
  }

  // Push is convenient for a local database. Netlify uses reviewed migrations instead.
  run(npx, ["drizzle-kit", "push"]);
  run(process.execPath, [path.join(root, "scripts", "seed-production.mjs")]);

  console.log("\nSetup completed successfully.");
  console.log(`Admin email: ${process.env.ADMIN_EMAIL}`);
  if (!noStart) {
    const start = (await ask("Start the development server now? (Y/n): ")).trim().toLowerCase();
    if (start !== "n") {
      console.log("\nOpen http://localhost:3000 — Admin: http://localhost:3000/admin-login");
      console.log("Press Ctrl+C to stop the server.\n");
      run(npm, ["run", "dev"], true);
    }
  }
  if (noStart) console.log("Start later with: npm run dev");
} catch (error) {
  console.error(`\nSetup could not finish: ${error instanceof Error ? error.message : "Unknown error"}`);
  console.error("Check the message above, fix the configuration, and run the setup again.");
  process.exitCode = 1;
}
