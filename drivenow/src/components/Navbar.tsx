import Link from "next/link";
import { getCurrentUser } from "@/lib/session";
import SignOutButton from "./SignOutButton";

export default async function Navbar() {
  const user = await getCurrentUser();
  return (
    <header className="border-b border-slate-200 bg-white">
      <nav className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3">
        <Link href="/" className="text-xl font-extrabold tracking-tight text-brand">
          Drive<span className="text-slate-900">Now</span>
        </Link>
        <div className="flex items-center gap-4 text-sm font-medium">
          <Link href="/cars" className="hover:text-brand">Cars</Link>
          {user && <Link href="/bookings" className="hover:text-brand">My bookings</Link>}
          {user?.role === "ADMIN" && <Link href="/admin" className="hover:text-brand">Admin</Link>}
          {user ? (
            <>
              <span className="hidden text-slate-500 sm:inline">{user.name}</span>
              <SignOutButton />
            </>
          ) : (
            <>
              <Link href="/login" className="hover:text-brand">Log in</Link>
              <Link href="/register" className="btn-primary">Sign up</Link>
            </>
          )}
        </div>
      </nav>
    </header>
  );
}
