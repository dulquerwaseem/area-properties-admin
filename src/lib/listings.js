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
    .update(data)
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
