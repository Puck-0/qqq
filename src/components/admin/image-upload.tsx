"use client";

import { useState } from "react";
import { useT } from "@/i18n/client";
import { IMAGE_BUCKET } from "@/lib/storage";
import { createClient } from "@/lib/supabase/client";
import type { FormState } from "./action-form";
import { useIsDemo } from "./demo-context";

const TYPES: Record<string, string> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" };
const MAX_BYTES = 5 * 1024 * 1024;

// Files go straight from the browser to Supabase Storage; only admins pass its policy.
export function ImageUpload({
  folder,
  save,
  multiple = false,
  label,
}: {
  folder: string;
  /** Server action that records the uploaded URLs. */
  save: (urls: string[]) => Promise<FormState>;
  multiple?: boolean;
  label: string;
}) {
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const demo = useIsDemo();
  const { a } = useT();

  async function upload(input: HTMLInputElement) {
    const files = Array.from(input.files ?? []);
    if (!files.length) return;
    if (demo) {
      setMessage(a.uploadDemo);
      input.value = "";
      return;
    }
    if (files.some((f) => !TYPES[f.type] || f.size > MAX_BYTES)) {
      setMessage(a.uploadBad);
      input.value = "";
      return;
    }

    setBusy(true);
    setMessage(a.uploading);
    const bucket = createClient().storage.from(IMAGE_BUCKET);
    const urls: string[] = [];
    let failed = false;

    for (const file of files) {
      const path = `${folder}/${crypto.randomUUID()}.${TYPES[file.type]}`;
      const { error } = await bucket.upload(path, file, { cacheControl: "31536000" });
      if (error) {
        failed = true;
        break;
      }
      urls.push(bucket.getPublicUrl(path).data.publicUrl);
    }

    const saved = urls.length ? await save(urls) : {};
    setMessage(failed || saved.error ? a.uploadFailed : "");
    setBusy(false);
    input.value = "";
  }

  return (
    <label className="block">
      <span className="mb-1 block text-sm">{label}</span>
      <input
        type="file"
        multiple={multiple}
        accept={Object.keys(TYPES).join(",")}
        disabled={busy}
        onChange={(e) => upload(e.currentTarget)}
      />
      <span role="status" className="ml-2 text-sm">{message}</span>
    </label>
  );
}
