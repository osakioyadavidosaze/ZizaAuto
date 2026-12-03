"use client";

import { useState } from "react";

export function CarGallery({ title, photos }: { title: string; photos: string[] }) {
  const images = photos.length ? photos : [];
  const [active, setActive] = useState(0);
  return (
    <div>
      <div className="relative aspect-[1.35] overflow-hidden bg-[#e7e5df]">
        {images[active] ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={images[active]} alt={`${title} view ${active + 1}`} className="h-full w-full object-cover" />
        ) : <div className="h-full bg-gradient-to-br from-stone-300 to-stone-100" />}
      </div>
      {images.length > 1 && <div className="mt-3 grid grid-cols-5 gap-3">
        {images.map((image, index) => (
          <button key={`${image}-${index}`} onClick={() => setActive(index)} aria-label={`View photo ${index + 1}`} aria-pressed={active === index} className={`aspect-[1.5] overflow-hidden border-2 ${active === index ? "border-[#b99763]" : "border-transparent"}`}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={image} alt="" className="h-full w-full object-cover" />
          </button>
        ))}
      </div>}
    </div>
  );
}
