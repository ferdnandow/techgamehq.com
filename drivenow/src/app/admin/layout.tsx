import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/session";

export const dynamic = "force-dynamic";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const user = await getCurrentUser();
  if (user?.role !== "ADMIN") redirect("/login?callbackUrl=/admin");
  return (
    <div className="space-y-6">
      <div className="flex gap-4 border-b border-slate-200 pb-3 text-sm font-medium">
        <Link href="/admin" className="hover:text-brand">Dashboard & bookings</Link>
        <Link href="/admin/cars" className="hover:text-brand">Fleet</Link>
      </div>
      {children}
    </div>
  );
}
