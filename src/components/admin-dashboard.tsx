"use client";

import { ChangeEvent, DragEvent, FormEvent, useCallback, useEffect, useState } from "react";
import { ArrowDown, ArrowUp, ImagePlus, LogOut, Plus, Save, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { brand } from "@/config/brand";
import { fallbackHero } from "@/lib/data";
import { getSupabase, supabaseConfigured } from "@/lib/supabase";
import type { Car, HeroBanner, Inquiry } from "@/lib/types";

type Draft = {
  title: string; make: string; model: string; year: string; trim: string;
  price_ngn: string; condition: string; body_type: string; mileage_km: string;
  transmission: string; fuel_type: string; color: string; interior_color: string;
  engine: string; vin: string; location: string; description: string;
  is_featured: boolean; status: string; photo_urls: string[];
};

const emptyDraft: Draft = {
  title: "", make: "", model: "", year: "", trim: "", price_ngn: "",
  condition: "Foreign Used / Tokunbo", body_type: "SUV", mileage_km: "0",
  transmission: "Automatic", fuel_type: "Petrol", color: "", interior_color: "",
  engine: "", vin: "", location: "Lagos", description: "", is_featured: false,
  status: "available", photo_urls: [],
};
const inputClass = "h-11 w-full border border-black/15 bg-white px-3 text-sm";
const textAreaClass = "w-full border border-black/15 bg-white p-3 text-sm";

export function AdminDashboard() {
  const router = useRouter();
  const [cars, setCars] = useState<Car[]>([]);
  const [inquiries, setInquiries] = useState<Inquiry[]>([]);
  const [hero, setHero] = useState<HeroBanner>(fallbackHero);
  const [draft, setDraft] = useState<Draft>(emptyDraft);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [tab, setTab] = useState<"inventory" | "banner" | "inquiries">("inventory");
  const [heroFile, setHeroFile] = useState<File | null>(null);
  const [carUploadBusy, setCarUploadBusy] = useState(false);

  const loadData = useCallback(async () => {
    const supabase = getSupabase();
    if (!supabase) {
      setMessage("Supabase is not configured. Set the environment variables in .env.local.");
      setLoading(false);
      return;
    }
    const [carsResult, inquiriesResult, heroResult] = await Promise.all([
      supabase.from("cars").select("*").order("created_at", { ascending: false }),
      supabase.from("inquiries").select("*").order("created_at", { ascending: false }),
      supabase.from("site_settings").select("image_url,headline,subheadline,cta_text,cta_link").eq("key", "hero").maybeSingle(),
    ]);
    const errors = [carsResult.error, inquiriesResult.error, heroResult.error].filter(Boolean);
    if (errors.length) setMessage(errors.map((error) => error?.message).join(" · "));
    if (carsResult.data) setCars(carsResult.data as Car[]);
    if (inquiriesResult.data) setInquiries(inquiriesResult.data as Inquiry[]);
    if (heroResult.data) setHero({ ...fallbackHero, ...heroResult.data });
    setLoading(false);
  }, []);

  useEffect(() => { void loadData(); }, [loadData]);

  function updateDraft<K extends keyof Draft>(key: K, value: Draft[K]) {
    setDraft((current) => ({ ...current, [key]: value }));
  }

  async function uploadPhotoFiles(files: File[]) {
    if (!files.length) return;
    const supabase = getSupabase();
    if (!supabase) { setMessage("Supabase is not configured."); return; }
    setMessage("");
    setCarUploadBusy(true);
    const urls = [...draft.photo_urls];
    for (const file of files) {
      const path = `cars/${Date.now()}-${crypto.randomUUID()}-${file.name.replace(/[^a-zA-Z0-9._-]/g, "-")}`;
      const { error } = await supabase.storage.from("moto-media").upload(path, file, { upsert: false });
      if (error) {
        setMessage(`Photo upload failed: ${error.message}`);
        setCarUploadBusy(false);
        return;
      }
      const { data } = supabase.storage.from("moto-media").getPublicUrl(path);
      urls.push(data.publicUrl);
    }
    updateDraft("photo_urls", urls);
    setCarUploadBusy(false);
  }

  async function uploadFiles(event: ChangeEvent<HTMLInputElement>) {
    const files = Array.from(event.target.files || []);
    event.target.value = "";
    await uploadPhotoFiles(files);
  }

  async function handleDrop(event: DragEvent<HTMLLabelElement>) {
    event.preventDefault();
    await uploadPhotoFiles(Array.from(event.dataTransfer.files).filter((file) => file.type.startsWith("image/")));
  }

  function startEdit(car: Car) {
    setEditingId(car.id);
    setDraft({
      title: car.title, make: car.make, model: car.model, year: String(car.year),
      trim: car.trim || "", price_ngn: String(car.price_ngn), condition: car.condition,
      body_type: car.body_type, mileage_km: String(car.mileage_km),
      transmission: car.transmission, fuel_type: car.fuel_type, color: car.color,
      interior_color: car.interior_color || "", engine: car.engine || "", vin: car.vin || "",
      location: car.location, description: car.description, is_featured: car.is_featured,
      status: car.status, photo_urls: car.photo_urls || [],
    });
    setTab("inventory");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function cancelEdit() {
    setEditingId(null);
    setDraft(emptyDraft);
  }

  async function saveCar(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const supabase = getSupabase();
    if (!supabase) { setMessage("Supabase is not configured."); return; }
    setBusy(true);
    setMessage("");
    const slug = draft.title.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
    const payload = {
      slug, title: draft.title.trim(), make: draft.make.trim(), model: draft.model.trim(),
      year: Number(draft.year), trim: draft.trim || null, price_ngn: Number(draft.price_ngn),
      condition: draft.condition, body_type: draft.body_type, mileage_km: Number(draft.mileage_km),
      transmission: draft.transmission, fuel_type: draft.fuel_type, color: draft.color.trim(),
      interior_color: draft.interior_color || null, engine: draft.engine || null, vin: draft.vin || null,
      location: draft.location.trim(), description: draft.description.trim(),
      is_featured: draft.is_featured, status: draft.status, photo_urls: draft.photo_urls,
    };
    const result = editingId
      ? await supabase.from("cars").update(payload).eq("id", editingId)
      : await supabase.from("cars").insert(payload);
    setBusy(false);
    if (result.error) { setMessage(`Could not save vehicle: ${result.error.message}`); return; }
    setMessage(editingId ? "Vehicle updated." : "Vehicle added.");
    cancelEdit();
    await loadData();
  }

  async function toggleSold(car: Car) {
    const supabase = getSupabase();
    if (!supabase) return;
    const status = car.status === "sold" ? "available" : "sold";
    const { error } = await supabase.from("cars").update({ status }).eq("id", car.id);
    if (error) { setMessage(`Could not update vehicle: ${error.message}`); return; }
    setCars((current) => current.map((item) => item.id === car.id ? { ...item, status } : item));
  }

  async function deleteCar(car: Car) {
    if (!window.confirm(`Permanently delete ${car.title}?`)) return;
    const supabase = getSupabase();
    if (!supabase) return;
    const { error } = await supabase.from("cars").delete().eq("id", car.id);
    if (error) { setMessage(`Could not delete vehicle: ${error.message}`); return; }
    setCars((current) => current.filter((item) => item.id !== car.id));
    setMessage(`${car.title} deleted.`);
  }

  async function saveHero(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const supabase = getSupabase();
    if (!supabase) { setMessage("Supabase is not configured."); return; }
    setBusy(true);
    setMessage("");
    let imageUrl = hero.image_url;
    if (heroFile) {
      const path = `hero/${Date.now()}-${crypto.randomUUID()}-${heroFile.name.replace(/[^a-zA-Z0-9._-]/g, "-")}`;
      const { error: uploadError } = await supabase.storage.from("moto-media").upload(path, heroFile, { upsert: false });
      if (uploadError) { setBusy(false); setMessage(`Banner upload failed: ${uploadError.message}`); return; }
      imageUrl = supabase.storage.from("moto-media").getPublicUrl(path).data.publicUrl;
    }
    const { error } = await supabase.from("site_settings").upsert({ key: "hero", ...hero, image_url: imageUrl, updated_at: new Date().toISOString() });
    setBusy(false);
    if (error) { setMessage(`Could not save banner: ${error.message}`); return; }
    setHero({ ...hero, image_url: imageUrl });
    setHeroFile(null);
    setMessage("Homepage banner saved and published.");
  }

  async function markContacted(inquiry: Inquiry) {
    const supabase = getSupabase();
    if (!supabase) return;
    const { error } = await supabase.from("inquiries").update({ contacted: !inquiry.contacted }).eq("id", inquiry.id);
    if (error) { setMessage(`Could not update inquiry: ${error.message}`); return; }
    setInquiries((current) => current.map((item) => item.id === inquiry.id ? { ...item, contacted: !item.contacted } : item));
  }

  async function signOut() {
    const supabase = getSupabase();
    if (supabase) await supabase.auth.signOut();
    router.replace("/admin/login");
    router.refresh();
  }

  if (loading) return <main className="grid min-h-screen place-items-center text-sm text-[#77766f]">Loading dealer dashboard…</main>;
  if (!supabaseConfigured) return <main className="container py-20"><a href="/" className="eyebrow text-[#9b835e]">← {brand.name}</a><h1 className="serif mt-8 text-4xl">Connect your Supabase project</h1><p className="mt-4 max-w-xl text-sm leading-7 text-[#77766f]">Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY to .env.local, then restart the app. Follow the project README to create the database and administrator account.</p><a href="/admin/login" className="mt-6 inline-block underline">Go to sign in</a></main>;

  return (
    <main className="min-h-screen bg-[#f5f4ef]">
      <header className="border-b border-black/10 bg-white">
        <div className="container flex min-h-20 items-center justify-between gap-4">
          <a href="/" className="eyebrow text-[#9b835e]">{brand.name} / Dealer</a>
          <button onClick={signOut} className="inline-flex items-center gap-2 text-xs"><LogOut size={15} /> Sign out</button>
        </div>
      </header>
      <div className="container py-8 md:py-12">
        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div><p className="eyebrow text-[#9b835e]">Showroom management</p><h1 className="serif mt-2 text-4xl md:text-5xl">Dashboard</h1></div>
          <div className="flex flex-wrap gap-2">
            {(["inventory", "banner", "inquiries"] as const).map((item) => <button key={item} onClick={() => setTab(item)} className={`px-4 py-3 text-[10px] font-bold uppercase tracking-[.12em] ${tab === item ? "bg-[#171714] text-white" : "bg-white text-[#77766f]"}`}>{item === "banner" ? "Hero banner" : item}</button>)}
          </div>
        </div>
        {message && <p role="status" className="mt-5 border border-[#b99763]/30 bg-[#b99763]/10 p-3 text-sm">{message}</p>}

        {tab === "inventory" && <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1.1fr)_minmax(330px,.9fr)]">
          <section className="order-2 space-y-3 lg:order-1">
            <h2 className="serif mb-4 text-2xl">Your vehicles <span className="ml-1 font-sans text-sm text-[#77766f]">({cars.length})</span></h2>
            {cars.map((car) => <article key={car.id} className="flex flex-col gap-4 border border-black/10 bg-white p-4 sm:flex-row sm:items-center">
              <div className="h-20 w-full shrink-0 bg-stone-200 sm:w-28">{car.photo_urls?.[0] && <img src={car.photo_urls[0]} alt="" className="h-full w-full object-cover" />}</div>
              <div className="min-w-0 flex-1"><h3 className="serif text-lg">{car.title}</h3><p className="mt-1 text-xs text-[#77766f]">{car.year} · ₦{car.price_ngn.toLocaleString("en-NG")} · {car.status}</p></div>
              <div className="flex flex-wrap gap-2">
                <button onClick={() => startEdit(car)} className="border border-black/15 px-3 py-2 text-[10px] uppercase tracking-wide">Edit</button>
                <button onClick={() => void toggleSold(car)} className="border border-black/15 px-3 py-2 text-[10px] uppercase tracking-wide">{car.status === "sold" ? "Mark available" : "Mark sold"}</button>
                <button onClick={() => void deleteCar(car)} aria-label={`Delete ${car.title}`} className="border border-red-200 px-3 py-2 text-red-700"><Trash2 size={14} /></button>
              </div>
            </article>)}
            {!cars.length && <p className="border border-dashed border-black/20 py-12 text-center text-sm text-[#77766f]">No vehicles yet. Add your first listing.</p>}
          </section>

          <section className="order-1 h-fit bg-white p-5 sm:p-7 lg:order-2">
            <div className="flex items-center justify-between"><h2 className="serif text-2xl">{editingId ? "Edit vehicle" : "Add a vehicle"}</h2>{editingId && <button onClick={cancelEdit} className="text-xs underline">Cancel</button>}</div>
            <form onSubmit={saveCar} className="mt-5 grid gap-4 sm:grid-cols-2">
              <label className="grid gap-1.5 text-xs sm:col-span-2">Listing title<input required value={draft.title} onChange={(e) => updateDraft("title", e.target.value)} className={inputClass} /></label>
              <label className="grid gap-1.5 text-xs">Make<input required value={draft.make} onChange={(e) => updateDraft("make", e.target.value)} className={inputClass} /></label>
              <label className="grid gap-1.5 text-xs">Model<input required value={draft.model} onChange={(e) => updateDraft("model", e.target.value)} className={inputClass} /></label>
              <label className="grid gap-1.5 text-xs">Year<input required type="number" min="1900" max="2100" value={draft.year} onChange={(e) => updateDraft("year", e.target.value)} className={inputClass} /></label>
              <label className="grid gap-1.5 text-xs">Trim<input value={draft.trim} onChange={(e) => updateDraft("trim", e.target.value)} className={inputClass} /></label>
              <label className="grid gap-1.5 text-xs">Price (₦)<input required type="number" min="0" value={draft.price_ngn} onChange={(e) => updateDraft("price_ngn", e.target.value)} className={inputClass} /></label>
              <label className="grid gap-1.5 text-xs">Condition<select value={draft.condition} onChange={(e) => updateDraft("condition", e.target.value)} className={inputClass}><option>Brand New</option><option>Foreign Used / Tokunbo</option><option>Nigerian Used</option></select></label>
              <label className="grid gap-1.5 text-xs">Body type<input value={draft.body_type} onChange={(e) => updateDraft("body_type", e.target.value)} className={inputClass} /></label>
              <label className="grid gap-1.5 text-xs">Mileage (km)<input type="number" min="0" value={draft.mileage_km} onChange={(e) => updateDraft("mileage_km", e.target.value)} className={inputClass} /></label>
              <label className="grid gap-1.5 text-xs">Transmission<input value={draft.transmission} onChange={(e) => updateDraft("transmission", e.target.value)} className={inputClass} /></label>
              <label className="grid gap-1.5 text-xs">Fuel type<input value={draft.fuel_type} onChange={(e) => updateDraft("fuel_type", e.target.value)} className={inputClass} /></label>
              <label className="grid gap-1.5 text-xs">Exterior color<input value={draft.color} onChange={(e) => updateDraft("color", e.target.value)} className={inputClass} /></label>
              <label className="grid gap-1.5 text-xs">Interior color<input value={draft.interior_color} onChange={(e) => updateDraft("interior_color", e.target.value)} className={inputClass} /></label>
              <label className="grid gap-1.5 text-xs">Engine<input value={draft.engine} onChange={(e) => updateDraft("engine", e.target.value)} className={inputClass} /></label>
              <label className="grid gap-1.5 text-xs">VIN / Chassis<input value={draft.vin} onChange={(e) => updateDraft("vin", e.target.value)} className={inputClass} /></label>
              <label className="grid gap-1.5 text-xs">Location<input value={draft.location} onChange={(e) => updateDraft("location", e.target.value)} className={inputClass} /></label>
              <label className="grid gap-1.5 text-xs">Status<select value={draft.status} onChange={(e) => updateDraft("status", e.target.value)} className={inputClass}><option value="available">Available</option><option value="reserved">Reserved</option><option value="sold">Sold</option></select></label>
              <label className="grid gap-1.5 text-xs sm:col-span-2">Description<textarea rows={4} value={draft.description} onChange={(e) => updateDraft("description", e.target.value)} className={textAreaClass} /></label>
              <label className="flex items-center gap-2 text-xs sm:col-span-2"><input type="checkbox" checked={draft.is_featured} onChange={(e) => updateDraft("is_featured", e.target.checked)} /> Feature this vehicle</label>
              <div className="sm:col-span-2">
                <label onDragOver={(event) => event.preventDefault()} onDrop={(event) => void handleDrop(event)} className="flex cursor-pointer items-center justify-center gap-2 border border-dashed border-black/20 p-5 text-xs hover:bg-stone-50"><ImagePlus size={17} /> {carUploadBusy ? "Uploading photos…" : "Choose or drop multiple photos"}<input type="file" accept="image/*" multiple disabled={carUploadBusy} onChange={uploadFiles} className="sr-only" /></label>
                <div className="mt-3 space-y-2">{draft.photo_urls.map((url, index) => <div key={`${url}-${index}`} className="flex items-center gap-2 border border-black/10 p-2">
                  <img src={url} alt={`Vehicle photo ${index + 1}`} className="h-12 w-16 object-cover" /><span className="min-w-0 flex-1 truncate text-[10px] text-[#77766f]">Photo {index + 1}</span>
                  <button type="button" aria-label="Move photo earlier" disabled={index === 0} onClick={() => { const next = [...draft.photo_urls]; [next[index - 1], next[index]] = [next[index], next[index - 1]]; updateDraft("photo_urls", next); }} className="p-1 disabled:opacity-30"><ArrowUp size={14} /></button>
                  <button type="button" aria-label="Move photo later" disabled={index === draft.photo_urls.length - 1} onClick={() => { const next = [...draft.photo_urls]; [next[index + 1], next[index]] = [next[index], next[index + 1]]; updateDraft("photo_urls", next); }} className="p-1 disabled:opacity-30"><ArrowDown size={14} /></button>
                  <button type="button" aria-label="Remove photo" onClick={() => updateDraft("photo_urls", draft.photo_urls.filter((_, i) => i !== index))} className="p-1 text-red-700"><Trash2 size={14} /></button>
                </div>)}</div>
              </div>
              <button disabled={busy || carUploadBusy} className="button-primary flex h-12 items-center justify-center gap-2 text-[10px] font-bold uppercase tracking-[.14em] disabled:opacity-50 sm:col-span-2"><Plus size={15} /> {busy ? "Saving…" : editingId ? "Save changes" : "Add vehicle"}</button>
            </form>
          </section>
        </div>}

        {tab === "banner" && <section className="mt-8 max-w-3xl bg-white p-5 sm:p-8">
          <p className="text-sm text-[#77766f]">Change the image and copy shown on your public homepage.</p>
          <form onSubmit={saveHero} className="mt-6 grid gap-4">
            <label className="grid gap-1.5 text-xs">Headline<input required value={hero.headline} onChange={(e) => setHero({ ...hero, headline: e.target.value })} className={inputClass} /></label>
            <label className="grid gap-1.5 text-xs">Subtitle<textarea required rows={3} value={hero.subheadline} onChange={(e) => setHero({ ...hero, subheadline: e.target.value })} className={textAreaClass} /></label>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="grid gap-1.5 text-xs">CTA button text<input required value={hero.cta_text} onChange={(e) => setHero({ ...hero, cta_text: e.target.value })} className={inputClass} /></label>
              <label className="grid gap-1.5 text-xs">CTA link<input required value={hero.cta_link} onChange={(e) => setHero({ ...hero, cta_link: e.target.value })} className={inputClass} /></label>
            </div>
            <label className="grid gap-1.5 text-xs">Current hero image URL<input value={hero.image_url} onChange={(e) => setHero({ ...hero, image_url: e.target.value })} className={inputClass} /></label>
            {hero.image_url && <img src={hero.image_url} alt="Current homepage hero" className="max-h-64 w-full object-cover" />}
            <label className="flex cursor-pointer items-center justify-center gap-2 border border-dashed border-black/20 p-5 text-xs"><ImagePlus size={17} /> {heroFile ? heroFile.name : "Upload a replacement banner image"}<input type="file" accept="image/*" onChange={(e) => setHeroFile(e.target.files?.[0] || null)} className="sr-only" /></label>
            <button disabled={busy} className="button-primary flex h-12 items-center justify-center gap-2 text-[10px] font-bold uppercase tracking-[.14em] disabled:opacity-50"><Save size={15} /> {busy ? "Saving…" : "Save banner"}</button>
          </form>
        </section>}

        {tab === "inquiries" && <section className="mt-8 space-y-3">
          <h2 className="serif mb-4 text-2xl">Customer inquiries <span className="font-sans text-sm text-[#77766f]">({inquiries.length})</span></h2>
          {inquiries.map((inquiry) => <article key={inquiry.id} className="grid gap-4 border border-black/10 bg-white p-5 md:grid-cols-[1fr_auto] md:items-center">
            <div><div className="flex flex-wrap items-center gap-3"><h3 className="serif text-xl">{inquiry.name}</h3><span className={`px-2 py-1 text-[9px] uppercase tracking-wide ${inquiry.contacted ? "bg-green-100 text-green-900" : "bg-[#f3eadb] text-[#78603c]"}`}>{inquiry.contacted ? "Contacted" : "New"}</span></div>
              <p className="mt-2 text-xs text-[#77766f]">{inquiry.inquiry_type.replaceAll("_", " ")} · {new Date(inquiry.created_at).toLocaleString()}</p>
              <p className="mt-1 text-xs">{inquiry.phone}{inquiry.email ? ` · ${inquiry.email}` : ""}</p>
              {inquiry.message && <p className="mt-3 max-w-3xl text-sm leading-6 text-[#77766f]">{inquiry.message}</p>}
            </div>
            <button onClick={() => void markContacted(inquiry)} className="border border-black/15 px-4 py-3 text-[10px] font-bold uppercase tracking-wide">{inquiry.contacted ? "Mark new" : "Mark contacted"}</button>
          </article>)}
          {!inquiries.length && <p className="border border-dashed border-black/20 py-12 text-center text-sm text-[#77766f]">No customer inquiries yet.</p>}
        </section>}
      </div>
    </main>
  );
}
