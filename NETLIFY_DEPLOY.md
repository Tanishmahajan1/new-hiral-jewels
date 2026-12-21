# Hiral Jewels — Netlify Option A

## Architecture

- **Netlify Next.js/OpenNext runtime:** public React pages, private admin pages and serverless API route handlers.
- **External PostgreSQL:** Neon, Supabase pooler, Railway or another managed Postgres provider.
- **Netlify Blobs:** persistent product-image uploads. Production, deploy previews and branch deploys use separate stores.
- **Automatic deploy preparation:** `drizzle-kit migrate` creates/updates tables, then the idempotent seed checks starter data without overwriting existing products. Local setup uses the same migrations so both environments keep a Drizzle migration history.

> **Do not use Netlify Drop for this project.** Drop publishes static files only, so `/api/admin/login`, database sessions and product management cannot work. Use Git continuous deployment or Netlify CLI with the build command in `netlify.toml`.

## 1. Add a managed PostgreSQL database

Create a database with Neon/Supabase/Railway and copy its **pooled** connection string. It should look like:

`postgresql://USER:PASSWORD@HOST:5432/DATABASE?sslmode=require`

Keep this value private. The local `127.0.0.1` database in `.env` is not reachable from Netlify.

## 2. Put the project in Git

The included `.gitignore` excludes `.env`, dependencies, builds and local uploads. Push the project to GitHub/GitLab/Bitbucket. Do not remove `.env` from `.gitignore` and do not upload your real `.env` or `.env.local` file.

## 3. Connect the repository in Netlify

1. Open **Netlify → Add new site → Import an existing project**.
2. Select the repository.
3. Keep the settings from `netlify.toml`:
   - **Build command:** `npx drizzle-kit migrate && node scripts/seed-production.mjs && npm run build`
   - **Publish directory:** `.next`
   - **Node version:** 22
4. Do not enable static export and do not replace the build command with only `npm run build`; the migration step is required for admin sessions.

Netlify automatically installs its current OpenNext Next.js adapter. A healthy deploy should list a server function, not “0 functions”.

## 4. Set environment variables — database and initial owner

Open **Site configuration → Environment variables** and add each variable with **Builds + Functions** scope (or **All scopes**). Builds-only variables are not reliably available to the login route at runtime.

| Name | Value |
|---|---|
| `DATABASE_URL` | Your managed PostgreSQL pooled connection string |
| `ADMIN_EMAIL` | Your private owner email |
| `ADMIN_PASSWORD` | A new, long, unique password — not the temporary preview password |
| `NEXT_PUBLIC_SITE_URL` | Optional absolute HTTP(S) URL for metadata. If unset, blank, or invalid, metadata uses the Netlify site URL when available. |
| `NETLIFY_NEXT_SKEW_PROTECTION` | `true` |

Optional connection tuning: `DB_POOL_MAX=5`.

`ADMIN_EMAIL` and `ADMIN_PASSWORD` seed or update the owner during deployment. The password is stored only as a **scrypt hash** in `admin_users`. After the first seed, login reads that database hash, so a missing/reset local env file does not disable the existing owner. Keep the Netlify variables if you want a later deploy to reset the owner password; once the owner exists, the database account is retained when they are absent.

**Changing any environment variable requires a new deploy.**

## 5. Deploy and verify login

1. Trigger a production deploy and read the build log. It must complete migrations, the seed check and `next build`.
2. Open `https://your-site-name.netlify.app/api/health`.
   - `ok` should be `true`
   - `database` should be `connected`
   - `adminConfigured` should be `true`
   - `databaseConfigured` should be `true`
   - `imageStorage` should be `netlify-blobs`
3. Open `https://your-site-name.netlify.app/admin-login`.
4. Sign in with the new owner credentials. Successful login now performs a full navigation to `/admin`, avoiding stale logged-out router caches.
5. Add a test product and image, submit a public enquiry, then redeploy and confirm that the image and data remain available.

### If login still shows an error

- **Tables already exist but migration history is empty:** The initial migrations can adopt an existing Hiral Jewels schema created by the old `drizzle-kit push` setup without dropping tables or deleting rows. Keep migrations enabled; they record the initial schema in Drizzle's history and apply any later changes.
- **ADMIN_CONFIG_MISSING / adminConfigured false:** confirm `DATABASE_URL` works and run the seed with `ADMIN_EMAIL` + `ADMIN_PASSWORD`, or restore the existing `admin_users` owner record from your database backup.
- **SESSION_STORE_UNAVAILABLE:** confirm the deploy log shows `drizzle-kit migrate` succeeding and that Netlify Functions can reach the database. Check the provider's IP/SSL/pooler settings.
- **HTTP 404 on `/api/admin/login`:** the site was published as static files or the Next.js/OpenNext function was not created. Redeploy from Git using `netlify.toml`, not Netlify Drop.
- **Incorrect email or password:** the route is working; verify the owner email and current password. A deploy with `ADMIN_EMAIL` / `ADMIN_PASSWORD` updates the stored scrypt hash.

## Netlify Blobs notes

No Blob token is normally needed in supported Netlify Functions; context is injected automatically and the store is initialized inside each request handler. Stores use strong consistency and the `ap-southeast-1` region by default.

If function logs explicitly report `MissingBlobsEnvironmentError`, add `NETLIFY_SITE_ID` and `NETLIFY_BLOBS_TOKEN` with Functions scope and redeploy. `NETLIFY_BLOBS_REGION` can override the region, but **do not change it after uploading images**, because the existing store will no longer be found.

Store names are context-specific (`hiral-images-production`, `hiral-images-deploy-preview`, etc.), preventing preview tests from overwriting production photos.

## Custom domain

After adding a custom domain, update `NEXT_PUBLIC_SITE_URL` to its HTTPS URL and redeploy. Keep admin credentials private and maintain regular PostgreSQL backups.
