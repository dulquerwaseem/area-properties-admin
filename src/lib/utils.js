export function formatDate(iso) {
  if (!iso) return "";
  return new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
}
export function formatPrice(v) {
  if (v >= 10000000) { const cr = v / 10000000; return `₹${cr % 1 === 0 ? cr.toFixed(0) : cr.toFixed(2)} Cr`; }
  if (v >= 100000) { const l = v / 100000; return `₹${l % 1 === 0 ? l.toFixed(0) : l.toFixed(1)} L`; }
  return `₹${v.toLocaleString("en-IN")}`;
}
export function buildSlug(title) {
  return title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
}
export function sortMedia(list) {
  const images = list.filter((m) => m.type === "image");
  const videos = list.filter((m) => m.type === "video");
  return [...images, ...videos];
}
