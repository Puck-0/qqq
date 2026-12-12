export const IMAGE_BUCKET = "product-images";

const publicPrefix = () =>
  `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/${IMAGE_BUCKET}/`;

/** Path inside the bucket for one of our public URLs, or null for any other URL. */
export function storagePath(url: string) {
  return url.startsWith(publicPrefix()) ? url.slice(publicPrefix().length) : null;
}
