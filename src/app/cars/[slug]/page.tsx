import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight, MapPin } from "lucide-react";
import { brand } from "@/config/brand";
import { demoCars } from "@/lib/data";
import { getSupabase } from "@/lib/supabase";
import type { Car } from "@/lib/types";
import { formatNaira } from "@/components/car-card";
import { CarGallery } from "@/components/car-gallery";
import { InquiryForm } from "@/components/inquiry-form";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";

export const dynamic = "force-dynamic";

async function findCar(slug: string): Promise<Car | undefined> {
  const supabase = getSupabase();
  if (supabase) {
    const { data } = await supabase.from("cars").select("*").eq("slug", slug).maybeSingle();
    if (data) return data as Car;
  }
  return demoCars.find((car) => car.slug === slug);
}

export default async function CarDetailsPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const car = await findCar(slug);
  if (!car) notFound();
  const whatsapp = `https://wa.me/${brand.whatsapp}?text=${encodeURIComponent(`Hello ${brand.name}, I’m interested in the ${car.title} listed at ${formatNaira(car.price_ngn)}.`)}`;
  const specs = [
    ["Make", car.make], ["Model", car.model], ["Year", String(car.year)], ["Trim", car.trim || "—"],
    ["Mileage", `${car.mileage_km.toLocaleString()} km`], ["Engine", car.engine || "—"],
    ["Transmission", car.transmission], ["Fuel type", car.fuel_type], ["Exterior color", car.color],
    ["Interior color", car.interior_color || "—"], ["VIN / Chassis", car.vin || "Available on request"],
    ["Location", car.location],
  ];
  return (
    <>
      <section className="bg-[#171714] text-white"><SiteHeader /><div className="container pb-10 pt-28"><a href="/#inventory" className="inline-flex items-center gap-2 text-xs text-white/65 hover:text-white"><ArrowLeft size={14} /> Back to collection</a></div></section>
      <main className="container grid gap-10 py-10 md:grid-cols-[1.2fr_.8fr] md:gap-14 md:py-16">
        <CarGallery title={car.title} photos={car.photo_urls || []} />
        <div>
          <p className="eyebrow text-[#9b835e]">{car.year} · {car.condition}</p>
          <h1 className="serif mt-3 text-4xl leading-tight md:text-5xl">{car.title}</h1>
          <p className="mt-5 text-2xl font-medium">{formatNaira(car.price_ngn)}</p>
          <p className="mt-6 text-sm leading-7 text-[#77766f]">{car.description}</p>
          <p className="mt-5 flex items-center gap-2 text-xs text-[#77766f]"><MapPin size={14} /> {car.location}</p>
          <div className="mt-7 space-y-3">
            <InquiryForm carId={car.id} carTitle={car.title} />
            <a href={whatsapp} target="_blank" rel="noreferrer" className="flex w-full items-center justify-center gap-2 border border-black/15 px-5 py-4 text-[10px] font-bold uppercase tracking-[.15em] hover:bg-black hover:text-white">
              Chat on WhatsApp <ArrowUpRight size={14} />
            </a>
          </div>
          {car.status !== "available" && <p className="mt-4 text-xs font-semibold uppercase tracking-wide text-[#9b835e]">Currently {car.status}</p>}
        </div>
        <section className="md:col-span-2">
          <p className="eyebrow text-[#9b835e]">Vehicle details</p>
          <h2 className="serif mt-2 text-3xl">Specifications</h2>
          <dl className="mt-6 grid border-l border-t border-black/10 sm:grid-cols-2 lg:grid-cols-3">
            {specs.map(([label, value]) => <div key={label} className="border-b border-r border-black/10 px-4 py-4"><dt className="eyebrow text-[#88867e]">{label}</dt><dd className="mt-2 text-sm">{value}</dd></div>)}
          </dl>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
