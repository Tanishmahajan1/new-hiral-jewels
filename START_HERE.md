# Hiral Jewels Option A — Download, Install & Start

## Images in this download

The complete Option A ZIP includes **all 20 images** in their original `public/images/` folder: four baby-top photos, two nose-pin images, four model/editorial photos, the original logo and nine additional jewellery/craft images. See **`IMAGES.md`** for the file-by-file manifest and sources.

A separate **`hiral-jewels-all-images.zip`** is also provided with the same 20 images organized into `tops/`, `nose-pins/`, `models/`, `brand/` and `additional/`. Runtime admin uploads are not embedded in source ZIPs; new bundled photos can be placed in `public/images/` before creating a future package.

## Sabse easy tareeqa

Aapko **Node.js 22 LTS** aur ek PostgreSQL database chahiye. Database ke liye local PostgreSQL install karne ki jagah free **Neon** database use karna easiest hai.

1. **Node.js 22 LTS install karein:** https://nodejs.org — install ke baad terminal/command prompt band karke dobara kholein.
2. Project ZIP ko **Extract/Unzip** karein.
3. Extract kiye hue project folder me terminal kholein:
   - **Windows:** folder open karein, address bar me `cmd` likhkar Enter dabayein. Ya `start-windows.bat` par double-click karein.
   - **Mac/Linux:** folder me terminal kholein aur `sh start-mac-linux.sh` chalayein.
4. Ye command chalayein:

   `node scripts/setup-local.mjs`

Setup automatically:
- `npm install` chalayega,
- aapse PostgreSQL URL, admin email aur naya password poochega,
- private `.env.local` banayega,
- database tables banayega,
- starter catalog check karega,
- poochhega ki development server abhi start karna hai.

Owner password plain text me save nahi hota—uska **scrypt hash `admin_users` table** me store hota hai. Isliye `.env.local` reset/delete hone par bhi existing database owner se login chalta rahega. Naya password set karne ke liye setup `--force` ke saath dobara chalayein.

Server start hone par ye links kholein:
- **Website:** http://localhost:3000
- **Private admin:** http://localhost:3000/admin-login

Server band karne ke liye terminal me **Ctrl+C** dabayein. Agli baar sirf `npm run dev` chalana hai.

## PostgreSQL URL kahan se milega?

### Recommended: Neon (local database install nahi karna padega)

1. neon.tech par free account/project banayein.
2. Project dashboard se **pooled connection string** copy karein.
3. Setup ke pehle sawaal me wahi poora URL paste karein. Isme username, password, host, database aur usually `sslmode=require` hona chahiye.

### Fully local PostgreSQL

PostgreSQL install karein, postgres user/password set karein aur `app_db` naam ka empty database banayein. Phir setup me ye format use karein:

`postgresql://postgres:YOUR_PASSWORD@127.0.0.1:5432/app_db`

Database pehle se hona chahiye; setup tables automatically banayega.

## Manual method (agar automatic setup na chalana ho)

Project folder me terminal kholekrar ye commands ek-ek karke chalayein:

1. `npm install`
2. `.env.example` ki copy `.env.local` naam se banayein:
   - Windows: `copy .env.example .env.local`
   - Mac/Linux: `cp .env.example .env.local`
3. `.env.local` ko Notepad/TextEdit me kholein aur ye values bharein:
   - `DATABASE_URL` — upar wala PostgreSQL URL
   - `ADMIN_EMAIL` — aapka private login email
   - `ADMIN_PASSWORD` — kam se kam 12 characters ka naya password
   - `NEXT_PUBLIC_SITE_URL=http://localhost:3000`
4. `npx drizzle-kit migrate`
5. `node scripts/seed-production.mjs`
6. `npm run dev`

## Production mode me local start

Development ke baad local production server test karna ho to:

1. `npm run build`
2. `npm run start`
3. http://localhost:3000 kholein.

## Setup dobara configure karna

Existing `.env.local` ko replace karke naya database/password set karna ho to:

`node scripts/setup-local.mjs --force`

Dependencies already installed hon to install skip kar sakte hain:

`node scripts/setup-local.mjs --no-install`

Sirf setup karna ho, server abhi start na karna ho to `--no-start` add karein.

## Common problems

- **`node`/`npm` not recognized:** Node.js install karke terminal band karke dobara kholein.
- **Database connection failed:** URL, username/password check karein; Neon me pooled URL aur `sslmode=require` use karein. Local DB me `app_db` database pehle banayein.
- **Admin login says not configured:** `node scripts/setup-local.mjs --force` chalakar owner seed karein. Existing owner ka login database hash se hota hai; server restart ke baad bhi problem ho to database connection aur `admin_users` table check karein.
- **Port 3000 busy:** chal raha server band karein, ya `npx next dev -p 3001` chalayein aur http://localhost:3001 kholein.
- **Migration/push prompt:** local database me purani conflicting tables hon to unka backup lein; fresh empty database use karna sabse safe hai.

## Netlify par chalana alag hai

Local `npm run dev` sirf aapke computer ke liye hai. Netlify deployment ke liye **`NETLIFY_DEPLOY.md`** follow karein. Netlify par development server start nahi hota; wahan Git build, environment variables aur serverless Functions use hote hain. **Netlify Drop is fullstack Option A ke liye suitable nahi hai.**

## Security

`.env.local` me database aur admin secrets hote hain. Ise GitHub, ZIP ya kisi aur ke saath share na karein. Included `.gitignore` ise Git se automatically block karta hai. Production par temporary preview password badal dein. Database me sirf password ka scrypt hash hota hai, plain password nahi.

## Social media logos

Instagram, Facebook, WhatsApp aur YouTube logos website ke top bar (desktop), mobile menu, contact section aur footer me dikhte hain. Default links aapki purani website se liye gaye hain:

- Instagram: https://instagram.com/hiral.jewels
- Facebook: https://facebook.com/hiraljewelss/
- YouTube: https://youtube.com/@Hiral_Jewels
- WhatsApp: 917389098246

Links badalne ke liye **Admin → Website settings → Social media** kholein. Link `https://` se start hona chahiye; field khali chhodne par wo logo website se hide ho jata hai. WhatsApp logo **Business details** wale WhatsApp number ko use karta hai.
