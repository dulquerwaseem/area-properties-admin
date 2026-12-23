import { supabase } from "./supabase";

const NONE = { visit: 0, whatsapp: 0, call: 0 };

// { site: {visit, whatsapp, call}, [listing id]: {...} } for the last `days` days (null = since the start)
export async function getVisits(days) {
  const { data, error } = await supabase.rpc("visit_totals", { p_days: days });
  if (error) throw error;
  const totals = { site: { ...NONE } };
  for (const { listing_id, kind, total } of data) {
    const key = listing_id || "site";
    totals[key] = { ...(totals[key] || NONE), [kind]: Number(total) };
  }
  return totals;
}
