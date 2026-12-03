import { ArrowUpRight, Mail, MapPin, Phone } from "lucide-react";
import { brand } from "@/config/brand";

export function SiteFooter() {
  return (
    <footer id="contact" className="bg-[#171714] text-white">
      <div className="container grid gap-12 py-16 md:grid-cols-[1.4fr_1fr_1fr] md:py-20">
        <div>
          <p className="eyebrow gold">The art of arriving</p>
          <h2 className="serif mt-4 text-3xl">{brand.name}</h2>
          <p className="mt-4 max-w-sm text-sm leading-7 text-white/55">
            A considered collection of exceptional automobiles. Your next chapter starts here.
          </p>
        </div>
        <div>
          <p className="eyebrow text-white/50">Visit our showroom</p>
          <p className="mt-5 flex items-start gap-3 text-sm leading-6 text-white/75">
            <MapPin className="mt-1 shrink-0 text-[#b99763]" size={17} /> {brand.address}
          </p>
        </div>
        <div>
          <p className="eyebrow text-white/50">Speak with our team</p>
          <a href={`tel:${brand.phone.replace(/\s/g, "")}`} className="mt-5 flex items-center gap-3 text-sm text-white/75">
            <Phone className="text-[#b99763]" size={17} /> {brand.phone}
          </a>
          <a href={`mailto:${brand.email}`} className="mt-4 flex items-center gap-3 text-sm text-white/75">
            <Mail className="text-[#b99763]" size={17} /> {brand.email}
          </a>
          <a href={`https://wa.me/${brand.whatsapp}`} target="_blank" rel="noreferrer" className="mt-4 inline-flex items-center gap-2 text-sm text-[#d3b786]">
            Chat on WhatsApp <ArrowUpRight size={15} />
          </a>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="container flex flex-col gap-3 py-5 text-[10px] tracking-wide text-white/40 sm:flex-row sm:justify-between">
          <span>© {new Date().getFullYear()} {brand.name}. All rights reserved.</span>
          <a href="/admin/login" className="hover:text-white/70">Dealer access</a>
        </div>
      </div>
    </footer>
  );
}
