"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";

export type Slide = { id: string; title: string; image: string | null; href: string | null };

/** The home poster: one image per slide (2:1), swipe on touch, dots, and a slow autoplay that stops on hover/touch and for reduced motion. */
export function HeroSlider({ slides, cta }: { slides: Slide[]; cta: string }) {
  const list = useRef<HTMLUListElement>(null);
  const paused = useRef(false);
  const [index, setIndex] = useState(0);

  const goTo = (n: number) => {
    const el = list.current;
    if (el) el.scrollTo({ left: n * el.clientWidth, behavior: "smooth" });
  };

  useEffect(() => {
    if (slides.length < 2 || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = setInterval(() => {
      const el = list.current;
      if (!el || paused.current) return;
      goTo((Math.round(el.scrollLeft / el.clientWidth) + 1) % slides.length);
    }, 6000);
    return () => clearInterval(timer);
  }, [slides.length]);

  return (
    <div
      className="relative overflow-hidden rounded-card bg-frame"
      onMouseEnter={() => (paused.current = true)}
      onMouseLeave={() => (paused.current = false)}
      onFocus={() => (paused.current = true)}
      onBlur={() => (paused.current = false)}
      onTouchStart={() => (paused.current = true)}
    >
      <ul
        ref={list}
        onScroll={(e) => setIndex(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth))}
        className="flex snap-x snap-mandatory overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {slides.map((s, n) => (
          <li key={s.id} className="relative aspect-[2/1] w-full shrink-0 snap-center">
            {s.image && <Image src={s.image} alt="" fill preload={n === 0} sizes="(max-width: 1152px) 100vw, 1152px" className="object-cover" />}
            <span className="absolute inset-0 bg-gradient-to-r from-black/75 via-black/35 to-transparent" />
            <span className="absolute inset-y-0 start-0 flex max-w-[78%] flex-col items-start justify-end gap-2 p-4 sm:max-w-[60%] sm:gap-4 sm:p-10">
              <span className="font-display text-xl font-bold uppercase leading-tight tracking-tight text-white sm:text-5xl">{s.title}</span>
              {s.href && (
                <Link href={s.href} className="btn-primary min-h-9! px-3! text-xs! sm:min-h-11! sm:px-5! sm:text-sm!">
                  {cta}
                </Link>
              )}
            </span>
          </li>
        ))}
      </ul>
      {slides.length > 1 && (
        <div className="absolute inset-x-0 bottom-1 flex justify-center">
          {slides.map((s, n) => (
            <button key={s.id} type="button" aria-label={`${n + 1}`} aria-current={n === index} onClick={() => goTo(n)} className="group grid size-6 place-items-center">
              <span className="block h-1.5 w-1.5 rounded-full bg-white/50 transition-all group-aria-[current=true]:w-5 group-aria-[current=true]:bg-accent" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
