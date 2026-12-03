import { ArrowUpRight, Gauge, Fuel, Settings2 } from "lucide-react";
import type { Car } from "@/lib/types";
import { brand } from "@/config/brand";

export function formatNaira(price: number) {
  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    maximumFractionDigits: 0,
  }).format(price);
}

export function CarCard({ car }: { car: Car }) {
  const image = car.photo_urls?.[0] || "";
  const waText = encodeURIComponent(`Hello ${brand.name}, I'm interested in the ${car.title} (${formatNaira(car.price_ngn)}).`);
  return (
    <article className="group overflow-hidden border border-black/8 bg-white">
      <a href={`/cars/${car.slug}`} className="relative block aspect-[1.42] overflow-hidden bg-[#e9e7e1]">
        {image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={image} alt={car.title} className="h-full w-full object-cover transition duration-700 group-hover:scale-[1.04]" />
        ) : <div className="h-full w-full bg-gradient-to-br from-stone-300 to-stone-100" />}
        <div className="absolute left-4 top-4 flex gap-2">
          {car.status === "sold" ? <span className="bg-black/80 px-3 py-1.5 text-[9px] uppercase tracking-[.16em] text-white">Sold</span> : null}
          {car.is_featured ? <span className="bg-[#c5a572] px-3 py-1.5 text-[9px] uppercase tracking-[.16em] text-black">Featured</span> : null}
          {car.condition === "Foreign Used / Tokunbo" ? <span className="bg-white/90 px-3 py-1.5 text-[9px] uppercase tracking-[.16em] text-black">Tokunbo</span> : null}
        </div>
      </a>
      <div className="p-5 sm:p-6">
        <p className="eyebrow text-[#9b835e]">{car.year} · {car.condition}</p>
        <a href={`/cars/${car.slug}`} className="serif mt-2 block text-[22px] leading-tight hover:text-[#947649]">{car.title}</a>
        <p className="mt-3 text-lg font-semibold">{formatNaira(car.price_ngn)}</p>
        <div className="mt-5 grid grid-cols-3 gap-2 border-y border-black/8 py-4 text-[10px] text-[#77766f]">
          <span className="flex items-center gap-1.5"><Gauge size={13} /> {car.mileage_km.toLocaleString()} km</span>
          <span className="flex items-center gap-1.5"><Settings2 size={13} /> {car.transmission}</span>
          <span className="flex items-center gap-1.5"><Fuel size={13} /> {car.fuel_type}</span>
        </div>
        <div className="mt-5 flex items-center justify-between">
          <a href={`/cars/${car.slug}`} className="text-[10px] font-bold uppercase tracking-[.14em]">View details <span aria-hidden>→</span></a>
          <a href={`https://wa.me/${brand.whatsapp}?text=${waText}`} target="_blank" rel="noreferrer" className="flex items-center gap-1 text-[10px] font-semibold uppercase tracking-[.1em] text-[#88724f]">
            Inquire <ArrowUpRight size={13} />
          </a>
        </div>
      </div>
    </article>
  );
}
