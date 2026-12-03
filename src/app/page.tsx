import { ArrowDown, ArrowUpRight, CircleDollarSign, RefreshCw, ShieldCheck } from "lucide-react";
import { fallbackHero, demoCars } from "@/lib/data";
import { getSupabase } from "@/lib/supabase";
import type { Car, HeroBanner } from "@/lib/types";
import { Inventory } from "@/components/inventory";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { TradeInForm } from "@/components/trade-in-form";

export const dynamic = "force-dynamic";

async function loadShowroom() {
  const supabase = getSupabase();
  if (!supabase) return { hero: fallbackHero, cars: demoCars };

  const [heroResult, carsResult] = await Promise.all([
    supabase.from("site_settings").select("image_url,headline,subheadline,cta_text,cta_link").eq("key", "hero").maybeSingle(),
    supabase.from("cars").select("*").order("is_featured", { ascending: false }).order("created_at", { ascending: false }),
  ]);
  const hero = heroResult.data ? { ...fallbackHero, ...heroResult.data } as HeroBanner : fallbackHero;
  const cars = carsResult.data?.length ? carsResult.data as Car[] : demoCars;
  return { hero, cars };
}

export default async function HomePage() {
  const { hero, cars } = await loadShowroom();
  const featuredCount = cars.filter((car) => car.is_featured && car.status !== "sold").length;
  return (
    <>
      <section className="relative flex min-h-[690px] items-end overflow-hidden bg-[#171714] pb-20 text-white md:min-h-[780px] md:pb-24">
        <div className="absolute inset-0 bg-cover bg-center" style={{ backgroundImage: `url("${hero.image_url}")` }} />
        <div className="absolute inset-0 bg-gradient-to-r from-black/75 via-black/35 to-black/5" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-black/20" />
        <SiteHeader />
        <div className="container relative z-10 pt-28">
          <p className="eyebrow text-[#d1b27e]">Exceptional vehicles. Extraordinary journeys.</p>
          <h1 className="serif mt-6 max-w-3xl text-5xl leading-[1.04] md:text-7xl">{hero.headline}</h1>
          <p className="mt-6 max-w-lg text-sm leading-7 text-white/75 md:text-base">{hero.subheadline}</p>
          <a href={hero.cta_link || "#inventory"} className="button-primary mt-9 inline-flex items-center gap-5 px-6 py-4 text-[10px] font-bold uppercase tracking-[.16em]">
            {hero.cta_text} <ArrowUpRight size={15} />
          </a>
          <a href="#inventory" className="ml-5 inline-flex items-center gap-2 text-[10px] uppercase tracking-[.15em] text-white/70">
            Scroll to explore <ArrowDown size={13} />
          </a>
        </div>
        <div className="absolute bottom-8 right-8 hidden items-center gap-3 text-[9px] uppercase tracking-[.16em] text-white/65 md:flex">
          <span className="h-px w-10 bg-[#c5a572]" /> {String(featuredCount).padStart(2, "0")} selected vehicles
        </div>
      </section>
      <Inventory cars={cars} />
      <section id="services" className="bg-[#eeece6]">
        <div className="container grid gap-10 py-16 md:grid-cols-4 md:gap-8 md:py-20">
          <div className="md:col-span-1">
            <p className="eyebrow text-[#9b835e]">The Ziza standard</p>
            <h2 className="serif mt-3 text-3xl">Confidence, built in.</h2>
          </div>
          {[
            { icon: CircleDollarSign, title: "Flexible finance", copy: "Ask about tailored payment plans designed around you." },
            { icon: ShieldCheck, title: "Inspected & assured", copy: "Every vehicle receives a careful, transparent inspection." },
            { icon: RefreshCw, title: "Trade-in made easy", copy: "Tell us about your car and receive a considered valuation." },
          ].map(({ icon: Icon, title, copy }) => (
            <div key={title} className="border-t border-black/15 pt-5">
              <Icon size={21} strokeWidth={1.4} className="text-[#a68a5b]" />
              <h3 className="serif mt-5 text-xl">{title}</h3>
              <p className="mt-2 text-sm leading-6 text-[#77766f]">{copy}</p>
            </div>
          ))}
        </div>
      </section>
      <TradeIn />
      <SiteFooter />
    </>
  );
}

function TradeIn() {
  return (
    <section className="container grid gap-8 py-16 md:grid-cols-[1fr_auto] md:items-center md:py-20">
      <div>
        <p className="eyebrow text-[#9b835e]">Your next move</p>
        <h2 className="serif mt-3 text-3xl md:text-4xl">Ready to trade up?</h2>
        <p className="mt-3 max-w-xl text-sm leading-6 text-[#77766f]">Share a few details about your current vehicle and our team will be in touch with a valuation.</p>
      </div>
      <TradeInForm />
    </section>
  );
}
