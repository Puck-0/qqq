import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { store } from "@/config/store";
import { getLocale, getT } from "@/i18n/server";
import { infoPages, infoSlugs, sizeChart, sizeChartHead, type InfoSlug } from "@/i18n/info-pages";

export const dynamicParams = false;
export const generateStaticParams = () => infoSlugs.map((page) => ({ page }));

const isSlug = (v: string): v is InfoSlug => (infoSlugs as readonly string[]).includes(v);

export async function generateMetadata({ params }: PageProps<"/[page]">): Promise<Metadata> {
  const { page } = await params;
  return isSlug(page) ? { title: infoPages[await getLocale()][page].title } : {};
}

// About, shipping & returns, size guide, FAQ, contact, privacy and terms: one template, text in src/i18n/info-pages.ts.
export default async function InfoPage({ params }: PageProps<"/[page]">) {
  const { page: slug } = await params;
  if (!isSlug(slug)) notFound();
  const locale = await getLocale();
  const t = await getT();
  const page = infoPages[locale][slug];

  return (
    <main className="container-page flex max-w-3xl flex-col gap-8 py-10 sm:py-14">
      <header className="flex flex-col gap-3">
        <h1 className="font-display text-4xl font-bold uppercase tracking-tight sm:text-5xl">{page.title}</h1>
        <p className="text-lg text-muted">{page.intro}</p>
      </header>

      {page.sections.map((s) => (
        <section key={s.h} className="flex flex-col gap-2 border-t border-line pt-5">
          <h2 className="text-xl font-bold">{s.h}</h2>
          {s.p.map((p) => (
            <p key={p} className="leading-relaxed">
              {p}
            </p>
          ))}
        </section>
      ))}

      {slug === "size-guide" && (
        <table className="w-full max-w-md border-collapse text-start">
          <thead>
            <tr className="border-b border-foreground text-start">
              {sizeChartHead[locale].map((h) => (
                <th key={h} className="py-2 pe-4 text-start font-bold">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {sizeChart.map(([size, cm]) => (
              <tr key={size} className="border-b border-line">
                <td className="py-2 pe-4">{size}</td>
                <td className="py-2 pe-4">{cm}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      {slug === "contact" && (
        <a href={`mailto:${store.contactEmail}`} className="btn-primary w-fit normal-case">
          {store.contactEmail}
        </a>
      )}
      {slug === "shipping-returns" && (
        <Link href="/size-guide" className="underline">
          {t.sizeGuide}
        </Link>
      )}
    </main>
  );
}
