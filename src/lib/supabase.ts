import { createClient } from "@supabase/supabase-js";

const supabaseKey =
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ??
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

export const supabaseConfigured =
  Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL) &&
  Boolean(supabaseKey);

export function getSupabase() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  if (!url || !supabaseKey) return null;
  return createClient(url, supabaseKey);
}
