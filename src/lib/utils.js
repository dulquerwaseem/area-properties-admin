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

function loadImageElement(file) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => { URL.revokeObjectURL(url); resolve(img); };
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error("Couldn't read image file.")); };
    img.src = url;
  });
}

export async function resizeImageToWebp(file, maxWidth = 1920, quality = 0.8) {
  const img = await loadImageElement(file);
  const scale = Math.min(1, maxWidth / img.naturalWidth);
  const width = Math.round(img.naturalWidth * scale);
  const height = Math.round(img.naturalHeight * scale);

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  ctx.drawImage(img, 0, 0, width, height);

  const blob = await new Promise((resolve, reject) => {
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("Couldn't encode image."))), "image/webp", quality);
  });

  const name = file.name.replace(/\.[^.]+$/, "") + ".webp";
  return new File([blob], name, { type: "image/webp" });
}
