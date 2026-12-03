"use client";

import { FormEvent, useState } from "react";
import { getSupabase, supabaseConfigured } from "@/lib/supabase";

export function TradeInForm() {
  const [open, setOpen] = useState(false);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");
    const form = event.currentTarget;
    const data = new FormData(form);
    if (!supabaseConfigured) {
      setMessage("Trade-in requests are not configured yet. Please contact our showroom by phone or WhatsApp.");
      return;
    }
    const supabase = getSupabase();
    if (!supabase) return;
    setBusy(true);
    const { error } = await supabase.from("inquiries").insert({
      name: data.get("name"),
      phone: data.get("phone"),
      email: data.get("email") || null,
      inquiry_type: "trade_in",
      car_id: null,
      message: `Trade-in vehicle: ${data.get("vehicle")}\n${data.get("message") || ""}`.trim(),
    });
    setBusy(false);
    if (error) {
      setMessage(`We could not submit your request: ${error.message}`);
      return;
    }
    form.reset();
    setMessage("Thank you. Our team will be in touch about your trade-in.");
  }

  return (
    <>
      <button onClick={() => { setOpen(true); setMessage(""); }} className="button-primary inline-flex items-center justify-center gap-3 px-6 py-4 text-[10px] font-bold uppercase tracking-[.14em]">
        Request a valuation <span aria-hidden>→</span>
      </button>
      {open && <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4" onMouseDown={(e) => { if (e.target === e.currentTarget) setOpen(false); }}>
        <div role="dialog" aria-modal="true" aria-labelledby="trade-in-heading" className="max-h-[90vh] w-full max-w-lg overflow-y-auto bg-[#f7f6f2] p-6 sm:p-9">
          <div className="flex items-start justify-between gap-5">
            <div><p className="eyebrow text-[#9b835e]">A fresh start</p><h2 id="trade-in-heading" className="serif mt-2 text-3xl">Trade-in valuation</h2></div>
            <button onClick={() => setOpen(false)} aria-label="Close form" className="text-xl text-[#77766f]">×</button>
          </div>
          <form onSubmit={submit} className="mt-7 grid gap-4">
            <label className="grid gap-1.5 text-xs">Your name<input required name="name" autoComplete="name" className="h-11 border border-black/15 bg-white px-3" /></label>
            <label className="grid gap-1.5 text-xs">Phone number<input required name="phone" type="tel" autoComplete="tel" className="h-11 border border-black/15 bg-white px-3" /></label>
            <label className="grid gap-1.5 text-xs">Email address <span className="text-[#77766f]">(optional)</span><input name="email" type="email" autoComplete="email" className="h-11 border border-black/15 bg-white px-3" /></label>
            <label className="grid gap-1.5 text-xs">Vehicle make, model and year<input required name="vehicle" placeholder="e.g. 2019 Toyota Camry" className="h-11 border border-black/15 bg-white px-3" /></label>
            <label className="grid gap-1.5 text-xs">Additional details <span className="text-[#77766f]">(optional)</span><textarea name="message" rows={3} placeholder="Mileage, condition, or anything else we should know" className="border border-black/15 bg-white p-3" /></label>
            <button disabled={busy} className="button-primary h-12 text-[10px] font-bold uppercase tracking-[.15em] disabled:opacity-60">{busy ? "Sending request…" : "Request valuation"}</button>
          </form>
          {message && <p role="status" className="mt-4 text-sm text-[#766445]">{message}</p>}
        </div>
      </div>}
    </>
  );
}
