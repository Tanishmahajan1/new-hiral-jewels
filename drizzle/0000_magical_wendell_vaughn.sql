CREATE TABLE IF NOT EXISTS "admin_sessions" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"token_hash" varchar(64) NOT NULL,
	"expires_at" timestamp with time zone NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "admin_sessions_token_hash_unique" UNIQUE("token_hash")
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "business_settings" (
	"id" integer PRIMARY KEY DEFAULT 1 NOT NULL,
	"business_name" varchar(120) DEFAULT 'Hiral Jewels' NOT NULL,
	"phone" varchar(32) DEFAULT '+91 73890 98246' NOT NULL,
	"email" varchar(180) DEFAULT 'tanishmahajan1997@gmail.com' NOT NULL,
	"whatsapp" varchar(32) DEFAULT '917389098246' NOT NULL,
	"address" varchar(240) DEFAULT 'Dhar, Madhya Pradesh' NOT NULL,
	"hours" varchar(120) DEFAULT 'Mon–Sat · 10:00–07:00' NOT NULL,
	"announcement" varchar(240) DEFAULT 'Wholesale enquiries welcome · Pan-India dispatch' NOT NULL,
	"hero_eyebrow" varchar(160) DEFAULT 'NOSE PINS · BABY TOPS · WHOLESALE' NOT NULL,
	"hero_title" varchar(160) DEFAULT 'Little details.' NOT NULL,
	"hero_italic" varchar(160) DEFAULT 'Lasting impressions.' NOT NULL,
	"hero_description" text DEFAULT 'Thoughtfully crafted nose pins and baby tops for retailers who value beautiful detail, dependable quality and lasting relationships.' NOT NULL,
	"about_title" varchar(180) DEFAULT 'Crafted with care. Chosen with emotion.' NOT NULL,
	"about_text" text DEFAULT 'Every piece has a journey of its own—from an idea and design to craftsmanship, finishing and finally reaching you. We pay attention to the smallest details because we know they can become part of someone''s biggest moments.' NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "catalog_products" (
	"id" serial PRIMARY KEY NOT NULL,
	"name" varchar(160) NOT NULL,
	"category" varchar(80) DEFAULT 'Baby Tops' NOT NULL,
	"material" varchar(120) DEFAULT '18K Gold' NOT NULL,
	"stone" varchar(120) DEFAULT '' NOT NULL,
	"price" integer DEFAULT 0 NOT NULL,
	"moq" integer DEFAULT 12 NOT NULL,
	"stock" integer DEFAULT 0 NOT NULL,
	"image" text DEFAULT '' NOT NULL,
	"description" text DEFAULT '' NOT NULL,
	"featured" boolean DEFAULT false NOT NULL,
	"active" boolean DEFAULT true NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "wholesale_enquiries" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"enquiry_number" varchar(32) NOT NULL,
	"customer_name" varchar(120) NOT NULL,
	"business_name" varchar(160),
	"email" varchar(180) NOT NULL,
	"phone" varchar(32) NOT NULL,
	"city" varchar(100),
	"message" text,
	"status" varchar(32) DEFAULT 'New' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "wholesale_enquiries_enquiry_number_unique" UNIQUE("enquiry_number")
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "wholesale_enquiry_items" (
	"id" serial PRIMARY KEY NOT NULL,
	"enquiry_id" uuid NOT NULL,
	"product_id" integer,
	"product_name" varchar(160) NOT NULL,
	"category" varchar(80) NOT NULL,
	"quantity" integer NOT NULL,
	"unit_price" integer NOT NULL
);
--> statement-breakpoint
DO $migration$
BEGIN
	IF NOT EXISTS (
		SELECT 1 FROM pg_constraint
		WHERE conrelid = 'public.wholesale_enquiry_items'::regclass
		AND conname = 'wholesale_enquiry_items_enquiry_id_wholesale_enquiries_id_fk'
	) THEN
		ALTER TABLE "public"."wholesale_enquiry_items"
			ADD CONSTRAINT "wholesale_enquiry_items_enquiry_id_wholesale_enquiries_id_fk"
			FOREIGN KEY ("enquiry_id") REFERENCES "public"."wholesale_enquiries"("id") ON DELETE CASCADE;
	END IF;
END;
$migration$;
