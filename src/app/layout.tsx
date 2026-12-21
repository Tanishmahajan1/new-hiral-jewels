import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { Cormorant_Garamond, Manrope } from "next/font/google";
import "./globals.css";

const serif = Cormorant_Garamond({ subsets: ["latin"], weight: ["400", "500", "600"], style: ["normal", "italic"], variable: "--font-serif", display: "swap" });
const sans = Manrope({ subsets: ["latin"], weight: ["400", "500", "600", "700"], variable: "--font-sans", display: "swap" });

function getMetadataBase() {
  for (const value of [process.env.NEXT_PUBLIC_SITE_URL, process.env.URL]) {
    const candidate = value?.trim();
    if (!candidate || !URL.canParse(candidate)) continue;

    const url = new URL(candidate);
    if (url.protocol === "https:" || url.protocol === "http:") return url;
  }

  return new URL("http://localhost:3000");
}

export const metadata: Metadata = {
  metadataBase: getMetadataBase(),
  title: "Hiral Jewels | Nose Pins & Baby Tops Wholesale",
  description: "Wholesale nose pins and baby tops from Hiral Jewels, Dhar. Quality-checked jewellery, retailer-first pricing and pan-India dispatch.",
  keywords: ["Hiral Jewels", "nose pins wholesale", "baby tops wholesale", "jewellery supplier Dhar", "wholesale jewellery India"],
  openGraph: { title: "Hiral Jewels — Little details. Lasting impressions.", description: "Nose pins and baby tops for retailers across India.", type: "website", images: ["/images/nose-editorials.jpg"] },
};

export const viewport: Viewport = { themeColor: "#173a31", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: ReactNode }) {
  return <html lang="en" className={`${serif.variable} ${sans.variable}`}><body>{children}</body></html>;
}
