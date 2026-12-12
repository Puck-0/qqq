"use client";

import { useState } from "react";
import { useT } from "@/i18n/client";
import { createClient } from "@/lib/supabase/client";

export function GoogleSignIn({ next = "/", className = "btn-outline", compact = false }: { next?: string; className?: string; compact?: boolean }) {
  const t = useT();
  const [failed, setFailed] = useState(false);

  async function signIn() {
    setFailed(false);
    const { error } = await createClient().auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(next)}`,
      },
    });
    if (error) setFailed(true);
  }

  return (
    <>
      <button type="button" onClick={signIn} className={className}>
        {compact && (
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden className="sm:hidden">
            <circle cx="12" cy="8" r="4" />
            <path d="M4 21a8 8 0 0 1 16 0" />
          </svg>
        )}
        <span className={compact ? "sr-only sm:not-sr-only" : undefined}>{t.signIn}</span>
      </button>
      {failed && <span role="alert">{t.signInFailed}</span>}
    </>
  );
}
