ALTER TABLE "business_settings" ADD COLUMN IF NOT EXISTS "instagram_url" varchar(300) DEFAULT 'https://instagram.com/hiral.jewels' NOT NULL;--> statement-breakpoint
ALTER TABLE "business_settings" ADD COLUMN IF NOT EXISTS "facebook_url" varchar(300) DEFAULT 'https://facebook.com/hiraljewelss/' NOT NULL;--> statement-breakpoint
ALTER TABLE "business_settings" ADD COLUMN IF NOT EXISTS "youtube_url" varchar(300) DEFAULT 'https://youtube.com/@Hiral_Jewels' NOT NULL;
