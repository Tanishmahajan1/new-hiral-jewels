import { boolean, integer, pgTable, serial, text, timestamp, uuid, varchar } from "drizzle-orm/pg-core";

export const catalogProducts = pgTable("catalog_products", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 160 }).notNull(),
  category: varchar("category", { length: 80 }).notNull().default("Baby Tops"),
  material: varchar("material", { length: 120 }).notNull().default("18K Gold"),
  stone: varchar("stone", { length: 120 }).notNull().default(""),
  price: integer("price").notNull().default(0),
  moq: integer("moq").notNull().default(12),
  stock: integer("stock").notNull().default(0),
  image: text("image").notNull().default(""),
  description: text("description").notNull().default(""),
  featured: boolean("featured").notNull().default(false),
  active: boolean("active").notNull().default(true),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const wholesaleEnquiries = pgTable("wholesale_enquiries", {
  id: uuid("id").primaryKey().defaultRandom(),
  enquiryNumber: varchar("enquiry_number", { length: 32 }).notNull().unique(),
  customerName: varchar("customer_name", { length: 120 }).notNull(),
  businessName: varchar("business_name", { length: 160 }),
  email: varchar("email", { length: 180 }).notNull(),
  phone: varchar("phone", { length: 32 }).notNull(),
  city: varchar("city", { length: 100 }),
  message: text("message"),
  status: varchar("status", { length: 32 }).notNull().default("New"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const wholesaleEnquiryItems = pgTable("wholesale_enquiry_items", {
  id: serial("id").primaryKey(),
  enquiryId: uuid("enquiry_id").notNull().references(() => wholesaleEnquiries.id, { onDelete: "cascade" }),
  productId: integer("product_id"),
  productName: varchar("product_name", { length: 160 }).notNull(),
  category: varchar("category", { length: 80 }).notNull(),
  quantity: integer("quantity").notNull(),
  unitPrice: integer("unit_price").notNull(),
});

export const adminUsers = pgTable("admin_users", {
  id: uuid("id").primaryKey().defaultRandom(),
  email: varchar("email", { length: 180 }).notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const adminSessions = pgTable("admin_sessions", {
  id: uuid("id").primaryKey().defaultRandom(),
  tokenHash: varchar("token_hash", { length: 64 }).notNull().unique(),
  expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const businessSettings = pgTable("business_settings", {
  id: integer("id").primaryKey().default(1),
  businessName: varchar("business_name", { length: 120 }).notNull().default("Hiral Jewels"),
  phone: varchar("phone", { length: 32 }).notNull().default("+91 73890 98246"),
  email: varchar("email", { length: 180 }).notNull().default("tanishmahajan1997@gmail.com"),
  whatsapp: varchar("whatsapp", { length: 32 }).notNull().default("917389098246"),
  instagramUrl: varchar("instagram_url", { length: 300 }).notNull().default("https://instagram.com/hiral.jewels"),
  facebookUrl: varchar("facebook_url", { length: 300 }).notNull().default("https://facebook.com/hiraljewelss/"),
  youtubeUrl: varchar("youtube_url", { length: 300 }).notNull().default("https://youtube.com/@Hiral_Jewels"),
  address: varchar("address", { length: 240 }).notNull().default("Dhar, Madhya Pradesh"),
  hours: varchar("hours", { length: 120 }).notNull().default("Mon–Sat · 10:00–07:00"),
  announcement: varchar("announcement", { length: 240 }).notNull().default("Wholesale enquiries welcome · Pan-India dispatch"),
  heroEyebrow: varchar("hero_eyebrow", { length: 160 }).notNull().default("NOSE PINS · BABY TOPS · WHOLESALE"),
  heroTitle: varchar("hero_title", { length: 160 }).notNull().default("Little details."),
  heroItalic: varchar("hero_italic", { length: 160 }).notNull().default("Lasting impressions."),
  heroDescription: text("hero_description").notNull().default("Thoughtfully crafted nose pins and baby tops for retailers who value beautiful detail, dependable quality and lasting relationships."),
  aboutTitle: varchar("about_title", { length: 180 }).notNull().default("Crafted with care. Chosen with emotion."),
  aboutText: text("about_text").notNull().default("Every piece has a journey of its own—from an idea and design to craftsmanship, finishing and finally reaching you. We pay attention to the smallest details because we know they can become part of someone's biggest moments."),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});
