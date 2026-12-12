-- Demo data. Run after schema.sql.
insert into products (slug, name, description_en, description_fr, description_ar, price_cents, discount_percent, is_published) values
 ('aero-run', 'Aero Run', 'Light daily running shoe.', 'Chaussure de course légère.', 'حذاء جري خفيف للاستعمال اليومي.', 12000, 0, true),
 ('court-classic', 'Court Classic', 'Everyday low-top sneaker.', 'Basket basse du quotidien.', 'حذاء رياضي منخفض لكل يوم.', 9500, 20, true),
 ('trail-peak', 'Trail Peak', 'Grippy shoe for rough ground.', null, null, 14500, 0, true);

insert into product_colors (product_id, name, hex)
select p.id, c.name, c.hex from products p
cross join (values ('Black', '#111111'), ('White', '#f5f5f5')) as c(name, hex);

insert into variants (color_id, size, stock)
select id, s::text, 8 from product_colors cross join generate_series(40, 45) as s;

insert into coupons (code, percent_off) values ('WELCOME10', 10);
insert into events (title_en, title_fr, title_ar) values ('New season drop', 'Nouvelle collection', 'تشكيلة الموسم الجديد');
