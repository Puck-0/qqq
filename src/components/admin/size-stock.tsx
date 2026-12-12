"use client";

import { useState } from "react";
import { useT } from "@/i18n/client";

const bySize = (a: string, b: string) => a.localeCompare(b, "en", { numeric: true });

/**
 * Pick the sizes on sale, then give each a quantity.
 * Submits one "size:X" field per size; an empty value removes the size.
 */
export function SizeStock({ sizes, stock }: { sizes: string[]; stock: Record<string, number> }) {
  const { a } = useT();
  const [all, setAll] = useState(() => [...sizes].sort(bySize));
  const [qty, setQty] = useState<Record<string, string>>(() =>
    Object.fromEntries(Object.entries(stock).map(([size, n]) => [size, String(n)])),
  );
  const [bulk, setBulk] = useState("");
  const [custom, setCustom] = useState("");

  const selected = all.filter((size) => size in qty);
  const total = selected.reduce((sum, size) => sum + (Number(qty[size]) || 0), 0);

  function toggle(size: string) {
    setQty((current) => {
      const next = { ...current };
      if (size in next) delete next[size];
      else next[size] = "0";
      return next;
    });
  }

  function addCustom() {
    const size = custom.trim();
    if (!size) return;
    if (!all.includes(size)) setAll([...all, size].sort(bySize));
    setQty((current) => ({ ...current, [size]: current[size] ?? "0" }));
    setCustom("");
  }

  return (
    <fieldset className="flex flex-col gap-3">
      <legend className="mb-2 text-sm">{a.sizesLegend}</legend>

      <div className="flex flex-wrap gap-2">
        {all.map((size) => (
          <button
            key={size}
            type="button"
            aria-pressed={size in qty}
            onClick={() => toggle(size)}
            className={`min-w-12 rounded border px-3 py-2 ${size in qty ? "bg-foreground text-background" : "opacity-60"}`}
          >
            {size}
          </button>
        ))}
      </div>

      <div className="flex gap-2">
        <input
          aria-label={a.otherSize}
          placeholder={a.otherSize}
          value={custom}
          maxLength={12}
          onChange={(e) => setCustom(e.target.value)}
          onKeyDown={(e) => {
            if (e.key !== "Enter") return;
            e.preventDefault();
            addCustom();
          }}
          className="field mt-0! w-32!"
        />
        <button type="button" onClick={addCustom} className="rounded border px-3">
          {a.addSize}
        </button>
      </div>

      {selected.length > 0 && (
        <>
          <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
            {selected.map((size) => (
              <label key={size} className="text-sm">
                {a.sizeN(size)}
                <input
                  name={`size:${size}`}
                  type="number"
                  min={0}
                  required
                  value={qty[size]}
                  onChange={(e) => setQty({ ...qty, [size]: e.target.value })}
                  className="field"
                />
              </label>
            ))}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <input
              aria-label={a.qtyAll}
              placeholder={a.qty}
              type="number"
              min={0}
              value={bulk}
              onChange={(e) => setBulk(e.target.value)}
              className="field mt-0! w-24!"
            />
            <button
              type="button"
              disabled={bulk === ""}
              onClick={() => setQty(Object.fromEntries(selected.map((size) => [size, bulk])))}
              className="rounded border px-3 py-2 disabled:opacity-50"
            >
              {a.applyAll}
            </button>
          </div>
        </>
      )}

      {/* Unselected sizes are sent empty so the server removes them. */}
      {all.filter((size) => !(size in qty)).map((size) => (
        <input key={size} type="hidden" name={`size:${size}`} value="" />
      ))}

      <p className="text-sm opacity-70">
        {a.sizesSummary(selected.length, total)}
      </p>
    </fieldset>
  );
}
