-- Security hardening for a database created before 2026-12-10 (new databases get this from schema.sql).
-- Limits what the product-images bucket accepts, even if the browser-side check is bypassed.
update storage.buckets
set file_size_limit = 5242880,
    allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp']
where id = 'product-images';
