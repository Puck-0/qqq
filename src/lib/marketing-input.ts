// Pure parsing and validation of the coupon and event forms.
import { parsePrice, parseWhole } from "./product-input";

const text = (form: FormData, key: string) => String(form.get(key) ?? "").trim();

/** "2026-12-31" -> ISO timestamp at the start or end of that day (UTC). */
export function parseDay(value: string, endOfDay = false): string | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const date = new Date(`${value}T${endOfDay ? "23:59:59" : "00:00:00"}Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(value) ? date.toISOString() : null;
}

export function readCoupon(form: FormData) {
  const code = text(form, "code").toUpperCase();
  const type = text(form, "type");
  const value = text(form, "value");
  const expires = text(form, "expires");
  const uses = text(form, "max_uses");

  if (!/^[A-Z0-9_-]{3,30}$/.test(code)) return { error: "code" } as const;

  const percent_off = type === "percent" ? parseWhole(value, 1, 90) : null;
  const amount_off_cents = type === "amount" ? parsePrice(value) : null;
  if (percent_off === null && amount_off_cents === null) {
    return { error: type === "percent" ? "percent" : "amount" } as const;
  }

  const expires_at = expires ? parseDay(expires, true) : null;
  if (expires && !expires_at) return { error: "expiry" } as const;
  const max_uses = uses ? parseWhole(uses, 1, 999999) : null;
  if (uses && max_uses === null) return { error: "maxUses" } as const;

  return {
    data: { code, percent_off, amount_off_cents, expires_at, max_uses, is_active: form.get("is_active") === "on" },
  } as const;
}

export function readEvent(form: FormData) {
  const title_en = text(form, "title_en");
  const link = text(form, "link");
  const starts = text(form, "starts");
  const ends = text(form, "ends");

  if (!title_en || title_en.length > 120) return { error: "titleEn" } as const;
  // A path on this site, or a full https address.
  if (link && !/^(\/(?![/\\])|https:\/\/)\S*$/.test(link)) return { error: "link" } as const;

  const starts_at = starts ? parseDay(starts) : new Date().toISOString();
  const ends_at = ends ? parseDay(ends, true) : null;
  if (!starts_at || (ends && !ends_at)) return { error: "date" } as const;
  if (ends_at && ends_at < starts_at) return { error: "dateOrder" } as const;

  return {
    data: {
      title_en,
      title_fr: text(form, "title_fr") || null,
      title_ar: text(form, "title_ar") || null,
      link: link || null,
      starts_at,
      ends_at,
      is_active: form.get("is_active") === "on",
    },
  } as const;
}

/** The UTC day of a stored timestamp, for a date input. */
export function toDay(timestamp: string | null | undefined) {
  return timestamp ? new Date(timestamp).toISOString().slice(0, 10) : "";
}
