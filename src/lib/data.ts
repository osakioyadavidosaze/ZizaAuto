import { getSupabase } from "@/lib/supabase";
import type { Car, HeroBanner } from "@/lib/types";

export const fallbackHero: HeroBanner = {
  image_url:
    "https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=2400&q=90",
  headline: "A finer way to move.",
  subheadline:
    "Discover exceptional vehicles, thoughtfully sourced for the journeys ahead.",
  cta_text: "Explore the collection",
  cta_link: "#inventory",
};

export const demoCars: Car[] = [
  {
    id: "demo-1",
    slug: "2022-mercedes-benz-g63-amg",
    title: "Mercedes-Benz G63 AMG",
    make: "Mercedes-Benz",
    model: "G63 AMG",
    year: 2022,
    trim: "AMG",
    price_ngn: 285000000,
    condition: "Foreign Used / Tokunbo",
    body_type: "SUV",
    mileage_km: 12400,
    transmission: "Automatic",
    fuel_type: "Petrol",
    color: "Obsidian Black",
    interior_color: "Nappa leather",
    engine: "4.0L V8 BiTurbo",
    vin: null,
    location: "Lagos",
    description:
      "An iconic expression of capability and craftsmanship. This G63 pairs a hand-finished cabin with effortless V8 performance.",
    photo_urls: [
      "https://images.unsplash.com/photo-1520031441872-265b1b8c2e4b?auto=format&fit=crop&w=1600&q=85",
      "https://images.unsplash.com/photo-1519641471654-76ce0107ad1b?auto=format&fit=crop&w=1600&q=85",
    ],
    is_featured: true,
    status: "available",
  },
  {
    id: "demo-2",
    slug: "2021-lexus-rx350",
    title: "Lexus RX 350",
    make: "Lexus",
    model: "RX 350",
    year: 2021,
    trim: "Luxury",
    price_ngn: 78000000,
    condition: "Foreign Used / Tokunbo",
    body_type: "SUV",
    mileage_km: 28600,
    transmission: "Automatic",
    fuel_type: "Petrol",
    color: "Sonic Titanium",
    interior_color: "Palomino",
    engine: "3.5L V6",
    vin: null,
    location: "Lagos",
    description:
      "Refined comfort and thoughtful technology come together in this beautifully maintained Lexus RX.",
    photo_urls: [
      "https://images.unsplash.com/photo-1606664515524-ed2f786a0bd6?auto=format&fit=crop&w=1600&q=85",
    ],
    is_featured: true,
    status: "available",
  },
  {
    id: "demo-3",
    slug: "2023-bmw-x5-xdrive40i",
    title: "BMW X5 xDrive40i",
    make: "BMW",
    model: "X5 xDrive40i",
    year: 2023,
    trim: "xDrive40i",
    price_ngn: 145000000,
    condition: "Foreign Used / Tokunbo",
    body_type: "SUV",
    mileage_km: 9100,
    transmission: "Automatic",
    fuel_type: "Petrol",
    color: "Carbon Black",
    interior_color: "Ivory White",
    engine: "3.0L Inline-6",
    vin: null,
    location: "Lagos",
    description:
      "Confident performance meets considered luxury in this low-mileage X5, ready for its next owner.",
    photo_urls: [
      "https://images.unsplash.com/photo-1555215695-3004980ad54e?auto=format&fit=crop&w=1600&q=85",
    ],
    is_featured: false,
    status: "available",
  },
];
