"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { brand } from "@/config/brand";
import { getSupabase, supabaseConfigured } from "@/lib/supabase";

export default function AdminLoginPage() {
  const router = useRouter();
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  async function signIn(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");
    const supabase = getSupabase();
    if (!supabase) {
      setMessage("Add your Supabase URL and anon key to .env.local before signing in.");
      return;
    }
    const values = new FormData(event.currentTarget);
    setBusy(true);
    const { data, error } = await supabase.auth.signInWithPassword({
      email: String(values.get("email")),
      password: String(values.get("password")),
    });
    setBusy(false);
    if (error) {
      setMessage(error.message);
      return;
    }
    if (data.user.app_metadata.role !== "admin") {
      await supabase.auth.signOut();
      setMessage("This account does not have dealer administrator access.");
      return;
    }
    router.replace("/admin");
    router.refresh();
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#171714] px-5 py-12">
      <div className="w-full max-w-md bg-[#f7f6f2] p-8 sm:p-11">
        <a href="/" className="eyebrow text-[#9b835e]">← {brand.name}</a>
        <h1 className="serif mt-8 text-4xl">Dealer sign in</h1>
        <p className="mt-3 text-sm leading-6 text-[#77766f]">Sign in with an administrator account to manage your showroom.</p>
        {!supabaseConfigured && <div className="mt-6 border border-[#b99763]/40 bg-[#b99763]/10 p-4 text-xs leading-5">Supabase is not configured. Copy <code>.env.example</code> to <code>.env.local</code>, add your project credentials, and restart the app.</div>}
        <form onSubmit={signIn} className="mt-7 grid gap-4">
          <label className="grid gap-1.5 text-xs">Email<input required name="email" type="email" autoComplete="username" className="h-12 border border-black/15 bg-white px-3" /></label>
          <label className="grid gap-1.5 text-xs">Password<input required name="password" type="password" autoComplete="current-password" className="h-12 border border-black/15 bg-white px-3" /></label>
          <button disabled={busy || !supabaseConfigured} className="button-primary mt-2 h-12 text-[10px] font-bold uppercase tracking-[.15em] disabled:opacity-50">{busy ? "Signing in…" : "Sign in securely"}</button>
        </form>
        {message && <p role="alert" className="mt-4 text-sm text-red-800">{message}</p>}
      </div>
    </main>
  );
}
