import { formatPrice, formatRate, isRateType } from "./utils";

export const PUBLIC_SITE_URL = "https://areaproperties.in";

export function propertyUrl(l) {
  return `${PUBLIC_SITE_URL}/property/${l.slug}`;
}

// The website makes this picture from the main photo (its scripts/small-photos.js), and
// WhatsApp shows it with the link. A new photo has one after the next website update.
export function sharePhotoUrl(l) {
  const id = l.photos?.[0]?.match(/\/([0-9a-f]{8})-[0-9a-f]{4}-[^/]+$/)?.[1];
  return id ? `${PUBLIC_SITE_URL}/media/share-${id}.jpg` : null;
}

// Up to three places, of different kinds where possible: metro, mall and school say more than two metros.
function nearbyPlaces(amenities) {
  const places = (amenities || []).filter((a) => a?.name);
  const firstOfKind = places.filter((a, i) => places.findIndex((b) => b.icon === a.icon) === i);
  const chosen = [...new Set([...firstOfKind, ...places])].slice(0, 3);
  return places.filter((a) => chosen.includes(a)).map((a) => `• ${[a.name, a.distance].filter(Boolean).join(", ")}`);
}

export function shareMessage(l) {
  const rate = isRateType(l.property_type) && formatRate(l.price_amount, l.area_sqft).replace("/sq.ft", " per sq.ft");
  const nearby = nearbyPlaces(l.amenities);
  const details = [
    l.bhk && `${l.bhk} BHK`,
    l.area_sqft > 0 && `Size: ${Number(l.area_sqft).toLocaleString("en-IN")} sq.ft`,
    l.facing && `Facing: ${l.facing}`,
    `Price: ${rate || formatPrice(l.price_amount)}`,
  ].filter(Boolean);
  return [
    "Hi, this is from Area Properties. Here are the property details:",
    [`*${l.title.trim()}*`, ...details].join("\n"),
    nearby.length > 0 && ["Nearby:", ...nearby].join("\n"),
    `Photos and videos:\n${propertyUrl(l)}`,
    "One visit will tell you more than any photo.\nWhich day suits you? Reply here, or just call me and I'll show you the property.",
  ].filter(Boolean).join("\n\n");
}

// "" = pick the chat in WhatsApp, null = not a phone number
export function whatsAppNumber(typed) {
  const text = typed.trim();
  if (!text) return "";
  const digits = text.replace(/\D/g, "").replace(/^0+/, "");
  if (/^[6-9]\d{9}$/.test(digits) && !text.startsWith("+")) return `91${digits}`;
  if (/^91[6-9]\d{9}$/.test(digits)) return digits;
  return /^(\+|00)/.test(text) && !digits.startsWith("91") && /^\d{8,15}$/.test(digits) ? digits : null;
}

export function whatsAppLink(l, number) {
  return `https://wa.me/${number}?text=${encodeURIComponent(shareMessage(l))}`;
}
