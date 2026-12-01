"use client";
import { useState } from "react";
import Link from "next/link";
import { signIn } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";

export default function AuthForm({ mode }: { mode: "login" | "register" }) {
  const router = useRouter();
  const callbackUrl = useSearchParams().get("callbackUrl") || "/cars";
  const [form, setForm] = useState({ name: "", email: "", phone: "", password: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) => setForm({ ...form, [k]: e.target.value });

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    if (mode === "register") {
      const res = await fetch("/api/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, phone: form.phone || undefined }),
      });
      if (!res.ok) {
        setBusy(false);
        return setError((await res.json()).error ?? "Sign up failed");
      }
    }
    const result = await signIn("credentials", { email: form.email, password: form.password, redirect: false });
    setBusy(false);
    if (result?.error) return setError("Wrong email or password");
    router.push(callbackUrl);
    router.refresh();
  }

  return (
    <form onSubmit={submit} className="card mx-auto max-w-sm space-y-4 p-6">
      <h1 className="text-2xl font-bold">{mode === "login" ? "Welcome back" : "Create your account"}</h1>
      {mode === "register" && (
        <>
          <div>
            <label className="label" htmlFor="name">Full name</label>
            <input id="name" required minLength={2} value={form.name} onChange={set("name")} className="input" />
          </div>
          <div>
            <label className="label" htmlFor="phone">Phone (optional)</label>
            <input id="phone" type="tel" value={form.phone} onChange={set("phone")} className="input" />
          </div>
        </>
      )}
      <div>
        <label className="label" htmlFor="email">Email</label>
        <input id="email" type="email" required value={form.email} onChange={set("email")} className="input" autoComplete="email" />
      </div>
      <div>
        <label className="label" htmlFor="password">Password</label>
        <input
          id="password"
          type="password"
          required
          minLength={mode === "register" ? 8 : 1}
          value={form.password}
          onChange={set("password")}
          className="input"
          autoComplete={mode === "login" ? "current-password" : "new-password"}
        />
      </div>
      {error && <p className="text-sm text-red-600">{error}</p>}
      <button className="btn-primary w-full" disabled={busy}>
        {busy ? "Please wait…" : mode === "login" ? "Log in" : "Sign up"}
      </button>
      <p className="text-center text-sm text-slate-500">
        {mode === "login" ? (
          <>No account? <Link href={`/register?callbackUrl=${encodeURIComponent(callbackUrl)}`} className="font-medium text-brand">Sign up</Link></>
        ) : (
          <>Already registered? <Link href={`/login?callbackUrl=${encodeURIComponent(callbackUrl)}`} className="font-medium text-brand">Log in</Link></>
        )}
      </p>
    </form>
  );
}
