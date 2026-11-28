import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { createBrowserClient } from "@supabase/ssr";

const URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

export const supabaseEnabled = Boolean(URL && KEY);

/** Server-side, stateless client for public reads. */
export function publicClient(): SupabaseClient | null {
  if (!supabaseEnabled) return null;
  return createClient(URL!, KEY!, { auth: { persistSession: false } });
}

let browser: SupabaseClient | null = null;
/** Browser client with auth session (admin + enquiry form). */
export function browserClient(): SupabaseClient | null {
  if (!supabaseEnabled) return null;
  if (!browser) browser = createBrowserClient(URL!, KEY!);
  return browser;
}

export const MEDIA_BUCKET = "media";
