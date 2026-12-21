export type ProductRecord = {
  id: number;
  name: string;
  category: string;
  material: string;
  stone: string;
  price: number;
  moq: number;
  stock: number;
  image: string;
  description: string;
  featured: boolean;
  active: boolean;
  createdAt: string;
  updatedAt: string;
};

export type EnquiryItemRecord = {
  id: number;
  productId: number | null;
  productName: string;
  category: string;
  quantity: number;
  unitPrice: number;
};

export type EnquiryRecord = {
  id: string;
  enquiryNumber: string;
  customerName: string;
  businessName: string | null;
  email: string;
  phone: string;
  city: string | null;
  message: string | null;
  status: string;
  createdAt: string;
  items: EnquiryItemRecord[];
};

export type SettingsRecord = {
  id: number;
  businessName: string;
  phone: string;
  email: string;
  whatsapp: string;
  instagramUrl: string;
  facebookUrl: string;
  youtubeUrl: string;
  address: string;
  hours: string;
  announcement: string;
  heroEyebrow: string;
  heroTitle: string;
  heroItalic: string;
  heroDescription: string;
  aboutTitle: string;
  aboutText: string;
  updatedAt: string;
};

export const defaultSettings: SettingsRecord = {
  id: 1,
  businessName: "Hiral Jewels",
  phone: "+91 73890 98246",
  email: "tanishmahajan1997@gmail.com",
  whatsapp: "917389098246",
  instagramUrl: "https://instagram.com/hiral.jewels",
  facebookUrl: "https://facebook.com/hiraljewelss/",
  youtubeUrl: "https://youtube.com/@Hiral_Jewels",
  address: "Dhar, Madhya Pradesh",
  hours: "Mon–Sat · 10:00–07:00",
  announcement: "Wholesale enquiries welcome · Pan-India dispatch",
  heroEyebrow: "NOSE PINS · BABY TOPS · WHOLESALE",
  heroTitle: "Little details.",
  heroItalic: "Lasting impressions.",
  heroDescription: "Thoughtfully crafted nose pins and baby tops for retailers who value beautiful detail, dependable quality and lasting relationships.",
  aboutTitle: "Crafted with care. Chosen with emotion.",
  aboutText: "Every piece has a journey of its own—from an idea and design to craftsmanship, finishing and finally reaching you. We pay attention to the smallest details because we know they can become part of someone's biggest moments.",
  updatedAt: "",
};

export const formatINR = (value: number) => new Intl.NumberFormat("en-IN", {
  style: "currency", currency: "INR", maximumFractionDigits: 0,
}).format(value);

export function validateProduct(body: Record<string, unknown>) {
  const name = String(body.name ?? "").trim();
  const category = String(body.category ?? "").trim();
  const price = Number(body.price);
  const moq = Number(body.moq);
  const stock = Number(body.stock);
  const image = String(body.image ?? "").trim();
  if (name.length < 2 || name.length > 160) throw new Error("Product name must be between 2 and 160 characters.");
  if (!category || category.length > 80) throw new Error("Please choose a valid category.");
  if (!Number.isInteger(price) || price < 0 || price > 100000000) throw new Error("Enter a valid wholesale price.");
  if (!Number.isInteger(moq) || moq < 1 || moq > 100000) throw new Error("MOQ must be at least 1.");
  if (!Number.isInteger(stock) || stock < 0 || stock > 10000000) throw new Error("Enter a valid stock quantity.");
  if (image && image.length > 2000) throw new Error("Image path is too long.");
  if (image && !image.startsWith("/") && !image.startsWith("https://")) throw new Error("Use an uploaded image or a secure https:// image URL.");
  return {
    name,
    category,
    material: String(body.material ?? "18K Gold").trim().slice(0, 120) || "18K Gold",
    stone: String(body.stone ?? "").trim().slice(0, 120),
    price,
    moq,
    stock,
    image,
    description: String(body.description ?? "").trim().slice(0, 3000),
    featured: Boolean(body.featured),
    active: body.active === undefined ? true : Boolean(body.active),
  };
}
