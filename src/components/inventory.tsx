"use client";

import { useMemo, useState } from "react";
import { Search, SlidersHorizontal } from "lucide-react";
import type { Car } from "@/lib/types";
import { CarCard } from "@/components/car-card";

export function Inventory({ cars }: { cars: Car[] }) {
  const [make, setMake] = useState("");
  const [condition, setCondition] = useState("");
  const [bodyType, setBodyType] = useState("");
  const [year, setYear] = useState("");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");

  const makes = useMemo(() => [...new Set([
    "Toyota", "Mercedes-Benz", "Lexus", "BMW", "Range Rover", "Honda", "Audi",
    "Porsche", "Land Rover", "Ford", ...cars.map((car) => car.make),
  ])].sort(), [cars]);
  const visibleCars = cars.filter((car) =>
    (!make || car.make === make) &&
    (!condition || car.condition === condition) &&
    (!bodyType || car.body_type === bodyType) &&
    (!year || car.year >= Number(year)) &&
    (!minPrice || car.price_ngn >= Number(minPrice)) &&
    (!maxPrice || car.price_ngn <= Number(maxPrice)),
  );

  return (
    <section id="inventory" className="container py-20 md:py-28">
      <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
        <div>
          <p className="eyebrow text-[#9b835e]">Curated for you</p>
          <h2 className="serif mt-3 text-4xl md:text-5xl">The collection</h2>
        </div>
        <p className="max-w-sm text-sm leading-6 text-[#77766f]">Distinctive vehicles, chosen for their quality, character and enduring value.</p>
      </div>
      <div className="mt-9 grid gap-3 bg-white p-4 shadow-sm md:grid-cols-3 lg:grid-cols-6 md:p-5">
        <label className="relative md:col-span-1">
          <span className="sr-only">Make or brand</span>
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-[#8f8d84]" size={15} />
          <select value={make} onChange={(e) => setMake(e.target.value)} className="h-11 w-full appearance-none border border-black/10 bg-white pl-9 pr-3 text-xs">
            <option value="">All makes</option>{makes.map((item) => <option key={item}>{item}</option>)}
          </select>
        </label>
        <select aria-label="Condition" value={condition} onChange={(e) => setCondition(e.target.value)} className="h-11 border border-black/10 bg-white px-3 text-xs">
          <option value="">Any condition</option><option>Brand New</option><option>Foreign Used / Tokunbo</option><option>Nigerian Used</option>
        </select>
        <select aria-label="Body type" value={bodyType} onChange={(e) => setBodyType(e.target.value)} className="h-11 border border-black/10 bg-white px-3 text-xs">
          <option value="">Any body type</option>{["SUV", "Sedan", "Coupe", "Truck", "Hatchback", "Van"].map((item) => <option key={item}>{item}</option>)}
        </select>
        <select aria-label="Minimum year" value={year} onChange={(e) => setYear(e.target.value)} className="h-11 border border-black/10 bg-white px-3 text-xs">
          <option value="">Any year</option>{[...new Set(cars.map((car) => car.year))].sort((a, b) => b - a).map((item) => <option key={item} value={item}>{item}+</option>)}
        </select>
        <label className="relative">
          <span className="sr-only">Minimum price</span>
          <select aria-label="Minimum price" value={minPrice} onChange={(e) => setMinPrice(e.target.value)} className="h-11 w-full appearance-none border border-black/10 bg-white px-3 text-xs">
            <option value="">Min price</option><option value="25000000">₦25m</option><option value="50000000">₦50m</option><option value="100000000">₦100m</option><option value="200000000">₦200m</option>
          </select>
        </label>
        <label className="relative">
          <span className="sr-only">Maximum price</span>
          <SlidersHorizontal className="absolute left-3 top-1/2 -translate-y-1/2 text-[#8f8d84]" size={14} />
          <select value={maxPrice} onChange={(e) => setMaxPrice(e.target.value)} className="h-11 w-full appearance-none border border-black/10 bg-white pl-9 pr-2 text-xs">
            <option value="">Any price</option><option value="50000000">Up to ₦50m</option><option value="100000000">Up to ₦100m</option><option value="200000000">Up to ₦200m</option><option value="500000000">Up to ₦500m</option>
          </select>
        </label>
      </div>
      <div className="mt-9 flex items-center justify-between">
        <p className="text-xs text-[#77766f]">{visibleCars.length} vehicle{visibleCars.length === 1 ? "" : "s"} available</p>
        {(make || condition || bodyType || year || minPrice || maxPrice) && <button className="text-xs underline" onClick={() => { setMake(""); setCondition(""); setBodyType(""); setYear(""); setMinPrice(""); setMaxPrice(""); }}>Clear filters</button>}
      </div>
      {visibleCars.length ? (
        <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{visibleCars.map((car) => <CarCard key={car.id} car={car} />)}</div>
      ) : <div className="mt-5 border border-dashed border-black/15 py-16 text-center text-sm text-[#77766f]">No vehicles match those filters. Try broadening your search.</div>}
    </section>
  );
}
