import Image from "next/image";
import { Menu, Phone } from "lucide-react";
import { brand } from "@/config/brand";

export function SiteHeader() {
  return (
    <header className="absolute inset-x-0 top-0 z-30 border-b border-white/15 text-white">
      <div className="container flex h-[82px] items-center justify-between">
        <a href="/" className="flex items-center gap-3" aria-label={`${brand.name} home`}>
          <Image src={brand.logo} alt="" width={38} height={38} />
          <span className="text-[15px] font-semibold tracking-[.19em] uppercase">{brand.name}</span>
        </a>
        <nav className="hidden items-center gap-9 text-[11px] uppercase tracking-[.16em] md:flex">
          <a className="text-white/75 transition hover:text-white" href="/#inventory">Our collection</a>
          <a className="text-white/75 transition hover:text-white" href="/#services">Our services</a>
          <a className="text-white/75 transition hover:text-white" href="/#contact">Visit us</a>
        </nav>
        <a href={`tel:${brand.phone.replace(/\s/g, "")}`} className="hidden items-center gap-2 text-xs md:flex">
          <Phone size={14} /> {brand.phone}
        </a>
        <a className="md:hidden" href="/#inventory" aria-label="Browse collection"><Menu size={23} /></a>
      </div>
    </header>
  );
}
