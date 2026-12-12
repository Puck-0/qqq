"use client";

import { useActionState, useEffect, useRef, useTransition } from "react";
import { useT } from "@/i18n/client";

export type FormState = { error?: string; ok?: string };

/** A form bound to a server action, showing its result. Typed values survive errors. */
export function ActionForm({
  action,
  children,
  submit,
  resetOnSuccess = false,
  className,
}: {
  action: (state: FormState, form: FormData) => Promise<FormState>;
  children: React.ReactNode;
  submit: string;
  resetOnSuccess?: boolean;
  className?: string;
}) {
  const t = useT();
  const [state, run, pending] = useActionState(action, {});
  const [, startTransition] = useTransition();
  const ref = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (resetOnSuccess && state.ok) ref.current?.reset();
  }, [state, resetOnSuccess]);

  return (
    <form
      ref={ref}
      className={className}
      onSubmit={(event) => {
        event.preventDefault();
        const data = new FormData(event.currentTarget);
        startTransition(() => run(data));
      }}
    >
      {children}
      <div className="flex flex-wrap items-center gap-3">
        <button type="submit" disabled={pending} className="btn-primary">
          {pending ? t.a.saving : submit}
        </button>
        {state.error && <p role="alert" className="text-red-700">{state.error}</p>}
        {state.ok && !pending && <p role="status" className="text-green-800">{state.ok}</p>}
      </div>
    </form>
  );
}
