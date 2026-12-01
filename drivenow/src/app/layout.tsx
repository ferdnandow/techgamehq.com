import type { Metadata } from "next";
import "./globals.css";
import Providers from "@/components/Providers";
import Navbar from "@/components/Navbar";

export const metadata: Metadata = {
  title: { default: "DriveNow — Car Rental", template: "%s | DriveNow" },
  description: "Rent a car in minutes. Pick your dates, choose a car, drive.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-slate-50 text-slate-900 antialiased">
        <Providers>
          <Navbar />
          <main className="mx-auto max-w-6xl px-4 py-8">{children}</main>
          <footer className="border-t border-slate-200 py-6 text-center text-xs text-slate-500">
            © {new Date().getFullYear()} DriveNow
          </footer>
        </Providers>
      </body>
    </html>
  );
}
