import { supabase } from "./supabase";

export async function uploadMedia(file, folder = "temp") {
  const path = `${folder}/${crypto.randomUUID()}-${file.name}`;
  const { error } = await supabase.storage.from("listing-media").upload(path, file);
  if (error) throw error;
  const { data } = supabase.storage.from("listing-media").getPublicUrl(path);
  return data.publicUrl;
}

export async function getListings() {
  const { data, error } = await supabase
    .from("listings")
    .select("*")
    .order("created_at", { ascending: false });
  if (error) throw error;
  return data;
}

export async function getListing(id) {
  const { data, error } = await supabase
    .from("listings")
    .select("*")
    .eq("id", id)
    .single();
  if (error) throw error;
  return data;
}

export async function createListing(data) {
  const { data: row, error } = await supabase
    .from("listings")
    .insert(data)
    .select()
    .single();
  if (error) throw error;
  return row;
}

export async function updateListing(id, data) {
  const { data: row, error } = await supabase
    .from("listings")
    .update({ ...data, updated_at: new Date().toISOString() })
    .eq("id", id)
    .select()
    .single();
  if (error) throw error;
  return row;
}

export async function deleteListing(id) {
  const { error } = await supabase.from("listings").delete().eq("id", id);
  if (error) throw error;
}

export async function markAsSold(id, slug) {
  if (slug) {
    const { data: files, error: listError } = await supabase.storage.from("listing-media").list(slug);
    if (listError) throw listError;
    if (files && files.length > 0) {
      const paths = files.map((f) => `${slug}/${f.name}`);
      const { error: removeError } = await supabase.storage.from("listing-media").remove(paths);
      if (removeError) throw removeError;
    }
  }
  return updateListing(id, { sale_status: "sold", photos: [], videos: [] });
}
