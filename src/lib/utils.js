export function formatDate(iso) {
  if (!iso) return "";
  return new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
}
export function formatPrice(v) {
  if (v >= 10000000) { const cr = v / 10000000; return `₹${cr % 1 === 0 ? cr.toFixed(0) : cr.toFixed(2)} Cr`; }
  if (v >= 100000) { const l = v / 100000; return `₹${l % 1 === 0 ? l.toFixed(0) : l.toFixed(1)} L`; }
  return `₹${v.toLocaleString("en-IN")}`;
}
// Same rule as the website: a plot is shown by its price per sq.ft, everything else by its total.
export function isRateType(type) {
  return type === "Plot";
}
export function formatRate(price, size) {
  return size > 0 ? `₹${Math.round(price / size).toLocaleString("en-IN")}/sq.ft` : "";
}
// The price per sq.ft and the total follow each other: whichever was typed last leads.
export function linkPrices(form) {
  const size = Number(form.size);
  if (form.priceFrom === "rate") {
    const total = Math.round(Number(form.rate) * size);
    return { ...form, price: total > 0 ? String(total) : "" };
  }
  return { ...form, rate: size > 0 && Number(form.price) > 0 ? rateFor(form.price, size) : "" };
}
export function rateFor(price, size) {
  return String(Number((Number(price) / Number(size)).toFixed(2)));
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

// Photos and videos load on the buyer's phone, so a big video makes the page slow.
export const MAX_VIDEO_MB = 25;

export function canPlayVideo(file) {
  return new Promise((resolve) => {
    const url = URL.createObjectURL(file);
    const video = document.createElement("video");
    const finish = (ok) => { clearTimeout(timer); URL.revokeObjectURL(url); resolve(ok); };
    const timer = setTimeout(() => finish(true), 5000); // no answer: give it the benefit of the doubt
    video.preload = "metadata";
    video.muted = true;
    video.onloadedmetadata = () => finish(video.videoWidth > 0);
    video.onerror = () => finish(false);
    video.src = url;
  });
}

// The website shows photos at up to about 1200 px, so bigger files would only slow the page down.
export async function resizeImageToWebp(file, quality = 0.8) {
  const img = await loadImageElement(file);
  const maxWidth = img.naturalHeight > img.naturalWidth ? 900 : 1200;
  const scale = Math.min(1, maxWidth / img.naturalWidth);
  const width = Math.round(img.naturalWidth * scale);
  const height = Math.round(img.naturalHeight * scale);

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  ctx.drawImage(img, 0, 0, width, height);

  const encode = (type) => new Promise((resolve, reject) => {
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("Couldn't encode image."))), type, quality);
  });
  let blob = await encode("image/webp");
  // Safari and iPhones can't make WebP and hand back a huge PNG instead
  if (blob.type !== "image/webp") blob = await encode("image/jpeg");

  const ext = blob.type === "image/webp" ? ".webp" : ".jpg";
  return new File([blob], file.name.replace(/\.[^.]+$/, "") + ext, { type: blob.type });
}
