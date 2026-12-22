import { createClient } from "@supabase/supabase-js";

// A stuck connection would leave a page on "Loading…" forever. So reading gives up after
// 6 seconds, and Supabase then tries again by itself. Saving and uploading have no limit.
function patientFetch(url, options = {}) {
  if (options.signal || (options.method && options.method !== "GET")) return fetch(url, options);
  return fetch(url, { ...options, signal: AbortSignal.timeout(6000) });
}

export const supabase = createClient(
  import.meta.env.VITE_SUPABASE_URL,
  import.meta.env.VITE_SUPABASE_ANON_KEY,
  { global: { fetch: patientFetch } }
);
