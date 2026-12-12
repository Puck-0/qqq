import Link from "next/link";
import { getT } from "@/i18n/server";
import { DemoProvider } from "@/components/admin/demo-context";
import { requireAdminPage } from "@/lib/admin-access";

// Server-side guard. The database (RLS) enforces the same rule on every write.
// Pages and server actions under /admin must still check access themselves.
export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const demo = (await requireAdminPage()) === "demo";
  const { a } = await getT();

  return (
    <DemoProvider demo={demo}>
      <div className="mx-auto w-full max-w-3xl p-4 sm:p-8">
        {demo && (
          <p className="mb-4 rounded border border-amber-500 p-3 text-sm">
            <strong>{a.demoTitle}</strong> {a.demoText}
          </p>
        )}
        <nav className="mb-6 flex flex-wrap gap-4 border-b pb-3">
          <Link href="/admin">{a.navOverview}</Link>
          <Link href="/admin/products">{a.navProducts}</Link>
          <Link href="/admin/coupons">{a.navCoupons}</Link>
          <Link href="/admin/events">{a.navEvents}</Link>
          <Link href="/admin/orders">{a.navOrders}</Link>
          <Link href="/admin/settings">{a.navSettings}</Link>
        </nav>
        {children}
      </div>
    </DemoProvider>
  );
}
