"use client";

import { useState, useTransition } from "react";
import type { FormState } from "./action-form";

export function DeleteButton({
  action,
  confirmText,
  children,
}: {
  action: () => Promise<FormState>;
  confirmText: string;
  children: React.ReactNode;
}) {
  const [result, setResult] = useState<FormState>();
  const [pending, startTransition] = useTransition();

  return (
    <>
      <button
        type="button"
        disabled={pending}
        className="btn-danger"
        onClick={() => {
          if (!window.confirm(confirmText)) return;
          startTransition(async () => setResult(await action()));
        }}
      >
        {children}
      </button>
      {result?.error && <span role="alert" className="text-red-700">{result.error}</span>}
      {result?.ok && <span role="status" className="text-sm text-green-800">{result.ok}</span>}
    </>
  );
}
