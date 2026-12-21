DO $seed$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM catalog_products) THEN
    INSERT INTO catalog_products (id,name,category,material,stone,price,moq,stock,image,description,featured,active) VALUES
    (1,'Meher Pearl Nose Pin','Nose Pins','18K Gold','Freshwater Pearl',149,12,240,'/images/nose-pin-pearl.jpg','A delicate gold nose pin finished with a lustrous pearl. A timeless, giftable design for everyday retail collections.',true,true),
    (2,'Noor Crystal Nose Pin','Nose Pins','18K Gold','Clear CZ',129,12,180,'/images/nose-pin-crystal.jpg','A subtle sparkling nose pin with a secure screw fitting and light-reflecting finish.',true,true),
    (3,'Classic CZ Baby Tops','Baby Tops','18K Gold','Cubic Zirconia',79,24,500,'/images/top-classic.jpg','Clean, light-catching stud tops designed as an easy everyday essential for your counter collection.',true,true),
    (4,'Hriday Heart Baby Tops','Baby Tops','18K Gold','Clear CZ',119,12,160,'/images/top-heart.jpg','A sweet heart silhouette with a bright finish, ideal for gifting and festive displays.',false,true),
    (5,'Diana Diamond Baby Tops','Baby Tops','18K Gold','Natural Diamond',199,12,90,'/images/top-diamond.jpg','Refined diamond-look studs with a classic setting and secure backs for premium counters.',true,true),
    (6,'Phool Floral Baby Tops','Baby Tops','18K Gold','Polki & CZ',139,12,140,'/images/top-floral.jpg','Petite floral-inspired tops with intricate detail and a warm gold finish.',false,true);
    PERFORM setval(pg_get_serial_sequence('catalog_products','id'),(SELECT MAX(id) FROM catalog_products));
  END IF;
END
$seed$;

INSERT INTO business_settings (id,business_name,phone,email,whatsapp,address,hours,announcement,hero_eyebrow,hero_title,hero_italic,hero_description,about_title,about_text) VALUES
(1,'Hiral Jewels','+91 73890 98246','tanishmahajan1997@gmail.com','917389098246','Dhar, Madhya Pradesh','Mon–Sat · 10:00–07:00','Wholesale enquiries welcome · Pan-India dispatch','NOSE PINS · BABY TOPS · WHOLESALE','Little details.','Lasting impressions.','Thoughtfully crafted nose pins and baby tops for retailers who value beautiful detail, dependable quality and lasting relationships.','Crafted with care. Chosen with emotion.','Every piece has a journey of its own—from an idea and design to craftsmanship, finishing and finally reaching you. We pay attention to the smallest details because we know they can become part of someone''s biggest moments.')
ON CONFLICT (id) DO NOTHING;
