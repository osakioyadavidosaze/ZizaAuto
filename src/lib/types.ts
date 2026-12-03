export type CarCondition = "Brand New" | "Foreign Used / Tokunbo" | "Nigerian Used";
export type CarStatus = "available" | "reserved" | "sold";

export type Car = {
  id: string;
  slug: string;
  title: string;
  make: string;
  model: string;
  year: number;
  trim: string | null;
  price_ngn: number;
  condition: CarCondition;
  body_type: string;
  mileage_km: number;
  transmission: string;
  fuel_type: string;
  color: string;
  interior_color: string | null;
  engine: string | null;
  vin: string | null;
  location: string;
  description: string;
  photo_urls: string[];
  is_featured: boolean;
  status: CarStatus;
  created_at?: string;
};

export type HeroBanner = {
  image_url: string;
  headline: string;
  subheadline: string;
  cta_text: string;
  cta_link: string;
};

export type Inquiry = {
  id: string;
  name: string;
  phone: string;
  email: string | null;
  inquiry_type: string;
  car_id: string | null;
  message: string | null;
  contacted: boolean;
  created_at: string;
};
