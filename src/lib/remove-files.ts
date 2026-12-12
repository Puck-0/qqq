import { IMAGE_BUCKET, storagePath } from "./storage";
import type { createClient } from "./supabase/server";

/** Deletes our own uploaded files; ignores any other URL. */
export async function removeFiles(db: Awaited<ReturnType<typeof createClient>>, urls: (string | null)[]) {
  const paths = urls.map((url) => (url ? storagePath(url) : null)).filter((p): p is string => p !== null);
  if (paths.length) await db.storage.from(IMAGE_BUCKET).remove(paths);
}
