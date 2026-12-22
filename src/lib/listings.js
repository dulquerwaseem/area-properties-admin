import { supabase } from "./supabase";

const BUCKET = "listing-media";
const YEAR = "31536000";

// Sends one file and reports how much of it has gone up (0 to 1).
// Supabase's own upload can't report progress, so this makes the same request itself.
export async function uploadMedia(file, folder, onProgress) {
  const name = file.name.replace(/[^A-Za-z0-9._-]+/g, "-").slice(-60);
  const path = `${folder}/${crypto.randomUUID()}-${name}`;
  const { data } = await supabase.auth.getSession();
  if (!data.session) throw new Error("You are logged out. Log in again in another tab, then try once more here.");

  const body = new FormData();
  body.append("cacheControl", YEAR); // the name is unique, so browsers may keep the file
  body.append("", file);

  await new Promise((resolve, reject) => {
    const request = new XMLHttpRequest();
    request.open("POST", `${import.meta.env.VITE_SUPABASE_URL}/storage/v1/object/${BUCKET}/${path}`);
    request.setRequestHeader("Authorization", `Bearer ${data.session.access_token}`);
    request.setRequestHeader("apikey", import.meta.env.VITE_SUPABASE_ANON_KEY);
    request.upload.onprogress = (e) => { if (e.lengthComputable) onProgress(e.loaded / e.total); };
    request.onload = () => {
      if (request.status >= 200 && request.status < 300) return resolve();
      let message = "";
      try { message = JSON.parse(request.responseText).message; } catch { /* no details given */ }
      reject(new Error(message || `the server answered ${request.status}`));
    };
    request.onerror = () => reject(new Error("the connection was lost. Please try again."));
    request.send(body);
  });

  return supabase.storage.from(BUCKET).getPublicUrl(path).data.publicUrl;
}

// Deletes files by their public address. Returns how many could not be deleted.
export async function removeMedia(urls) {
  const paths = urls
    .map((url) => url.split(`/object/public/${BUCKET}/`)[1])
    .filter(Boolean)
    .map(decodeURIComponent);
  if (paths.length === 0) return 0;
  const { data, error } = await supabase.storage.from(BUCKET).remove(paths);
  return error ? paths.length : paths.length - data.length;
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

export function allMedia(listing) {
  return [...(listing.photos || []), ...(listing.videos || [])];
}

// Both of these change the listing first and delete its files after that, so the
// website never points at files that are gone. They return how many files were left.
export async function deleteListing(id) {
  const listing = await getListing(id);
  const { error } = await supabase.from("listings").delete().eq("id", id);
  if (error) throw error;
  return removeMedia(allMedia(listing));
}

export async function markAsSold(id) {
  const listing = await getListing(id);
  await updateListing(id, { sale_status: "sold", photos: [], videos: [], photo_alt_texts: [] });
  return removeMedia(allMedia(listing));
}
