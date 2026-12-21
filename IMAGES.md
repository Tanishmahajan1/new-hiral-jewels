# Hiral Jewels — Complete Image Library

Option A includes **all 20 images (approximately 2.8 MB)** from `public/images`. The full project ZIP keeps the original flat `public/images/` structure so every existing `/images/...` reference works immediately after extraction.

The separate `hiral-jewels-all-images.zip` organizes the same files into categories for easy browsing.

## Baby tops — current catalog

| File | Design | Source |
|---|---|---|
| `top-classic.jpg` | Classic CZ Baby Tops | Pexels #28389455 — The Glorious Studio |
| `top-heart.jpg` | Hriday Heart Baby Tops | Pexels #29193422 — The Glorious Studio |
| `top-diamond.jpg` | Diana Diamond Baby Tops | Pexels #20943477 — The Glorious Studio |
| `top-floral.jpg` | Phool Floral Baby Tops | Pexels #20943478 — The Glorious Studio |

## Nose pins — current catalog

| File | Design | Source |
|---|---|---|
| `nose-pin-pearl.jpg` | Meher Pearl Nose Pin | Custom AI-generated starter image |
| `nose-pin-crystal.jpg` | Noor Crystal Nose Pin | Custom AI-generated starter image |

> The two nose-pin files are visual placeholders, not photographs of your physical inventory. Replace them with your real product photography before using the catalog for actual sales.

## Model / editorial photography

| File | Current use | Source |
|---|---|---|
| `nose-editorials.jpg` | Homepage hero — traditional Indian nose jewellery | Pexels #39016927 — Sourabh Narwade |
| `heros.jpg` | Our Story — bridal jewellery portrait | Pexels #8751528 — Anastasia Shuraeva |
| `wholesale-heros.jpg` | Alternate nose-ring model image included in the library | Pexels #30957679 — Çağrı KANMAZ |
| `editorial.jpg` | Alternate gold-necklace model image included in the library | Pexels #9509036 — cottonbro studio |

## Original brand asset

| File | Use | Source |
|---|---|---|
| `hiral-logo.png` | Header, footer, login and admin logo | Original logo downloaded from your existing Hiral Jewels website |

## Additional jewellery and craft images

These earlier library images are also included so the download does not omit any existing asset:

| File | Source |
|---|---|
| `bangles.jpg` | Pexels #14873626 — Nastia Ligrain |
| `chain.jpg` | Pexels #32874210 — Hatice Genç |
| `craft.jpg` | Pexels #7167020 — Antoni Shkraba |
| `earrings.jpg` | Pexels #32989030 — Kunal Lakhotia |
| `necklace-set.jpg` | Pexels #32797482 — Hatice Genç |
| `pearl-necklace.jpg` | Pexels #34372572 — Sergei Starostin |
| `pearl-rings.jpg` | Pexels #34372580 — Sergei Starostin |
| `rings.jpg` | Pexels #32797483 — Hatice Genç |
| `rose-set.jpg` | Pexels #32988685 — Kunal Lakhotia |

## Using your own photos

1. For the current website, sign in to `/admin-login`, edit a product and choose **Upload product photo**.
2. For photos that must ship inside a future source ZIP, place them in `public/images/` before creating that ZIP.
3. Use clear filenames such as `top-pearl-01.jpg` and update the product's image path to `/images/top-pearl-01.jpg` if referencing a bundled file directly.
4. Admin uploads made through the website go to local `data/uploads/` during local development and Netlify Blobs in production; those runtime uploads are intentionally not embedded in the source ZIP.

## Download packages

- `public/downloads/hiral-jewels-option-a-with-images.zip` — complete source, setup scripts, migrations and all 20 images. No `.env`, `.env.local`, dependencies, build output or runtime uploads.
- `public/downloads/hiral-jewels-all-images.zip` — only the complete image library, organized into `tops/`, `nose-pins/`, `models/`, `brand/` and `additional/`.

Stock images are included for the demo catalog/layout. Confirm the applicable stock-photo license for your commercial use and replace starter/AI imagery with your own product photography where required.
