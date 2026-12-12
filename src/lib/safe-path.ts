/** Only allow redirects to a path on this site. */
export function safePath(next: string | null) {
  if (!next || !next.startsWith("/")) return "/";
  const url = new URL(next, "http://local");
  return url.origin === "http://local" && !url.pathname.startsWith("//")
    ? url.pathname + url.search
    : "/";
}
