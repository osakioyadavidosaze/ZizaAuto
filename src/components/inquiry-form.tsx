"use client";

import { useState } from "react";
import { getSupabase, supabaseConfigured } from "@/lib/supabase";

export function InquiryForm({ carId, carTitle }: { carId: string; carTitle: string }) {
  const [open, setOpen] = useState(false);
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function submit(formData: FormData) {
    setMessage("");
    if (!supabaseConfigured) {
      setMessage("Online booking is not configured yet. Please contact our showroom by phone or WhatsApp.");
      return;
    }
    const supabase = getSupabase();
    if (!supabase) return;
    setSubmitting(true);
    const { error } = await supabase.from("inquiries").insert({
      name: formData.get("name"),
      phone: formData.get("phone"),
      email: formData.get("email") || null,
      inquiry_type: formData.get("inquiry_type"),
      car_id: carId.startsWith("demo-") ? null : carId,
      message: formData.get("message") || null,
    });
    setSubmitting(false);
    if (error) {
      setMessage(`We could not submit your request: ${error.message}`);
      return;
    }
    setMessage("Thank you. Our team will be in touch shortly.");
    (document.getElementById("inquiry-form") as HTMLFormElement | null)?.reset();
  }

  return (
    <>
      <button onClick={() => { setOpen(true); setMessage(""); }} className="button-primary w-full px-5 py-4 text-[10px] font-bold uppercase tracking-[.15em]">Book a test drive / inspection</button>
      {open && <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4" role="presentation" onMouseDown={(e) => { if (e.target === e.currentTarget) setOpen(false); }}>
        <div role="dialog" aria-modal="true" aria-labelledby="inquiry-heading" className="max-h-[90vh] w-full max-w-lg overflow-y-auto bg-[#f7f6f2] p-6 sm:p-9">
          <div className="flex items-start justify-between gap-5">
            <div><p className="eyebrow text-[#9b835e]">Let’s make it yours</p><h2 id="inquiry-heading" className="serif mt-2 text-3xl">Arrange a visit</h2><p className="mt-2 text-xs text-[#77766f]">{carTitle}</p></div>
            <button onClick={() => setOpen(false)} aria-label="Close form" className="text-xl text-[#77766f]">×</button>
          </div>
          <form id="inquiry-form" action={submit} className="mt-7 grid gap-4">
            <label className="grid gap-1.5 text-xs">Your name<input required name="name" autoComplete="name" className="h-11 border border-black/15 bg-white px-3" /></label>
            <label className="grid gap-1.5 text-xs">Phone number<input required name="phone" type="tel" autoComplete="tel" className="h-11 border border-black/15 bg-white px-3" /></label>
            <label className="grid gap-1.5 text-xs">Email address <span className="text-[#77766f]">(optional)</span><input name="email" type="email" autoComplete="email" className="h-11 border border-black/15 bg-white px-3" /></label>
            <label className="grid gap-1.5 text-xs">I’d like to<select name="inquiry_type" className="h-11 border border-black/15 bg-white px-3"><option value="inspection">Book an inspection</option><option value="test_drive">Book a test drive</option><option value="vehicle_inquiry">Ask about this vehicle</option></select></label>
            <label className="grid gap-1.5 text-xs">Message <span className="text-[#77766f]">(optional)</span><textarea name="message" rows={3} className="border border-black/15 bg-white p-3" /></label>
            <button disabled={submitting} className="button-primary mt-1 px-5 py-4 text-[10px] font-bold uppercase tracking-[.15em] disabled:opacity-60">{submitting ? "Sending request…" : "Send request"}</button>
          </form>
          {message && <p role="status" className="mt-4 text-sm text-[#766445]">{message}</p>}
        </div>
      </div>}
    </>
  );
}
