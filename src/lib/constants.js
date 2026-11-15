import {
  Church, GraduationCap, Stethoscope, Bus, TrainFront, Shield,
  ShoppingBag, Landmark, CreditCard, Trees, ShoppingCart, BookOpen,
  Flame, Fuel, UtensilsCrossed, Plane, Waves,
} from "lucide-react";
import { MasjidIcon, TempleIcon, GurudwaraIcon } from "../components/icons/AmenityGlyphs";

export const SF = "-apple-system, BlinkMacSystemFont, 'SF Pro Display', 'SF Pro Text', 'Segoe UI', Roboto, Helvetica, Arial, sans-serif";
export const GRADIENT = "linear-gradient(135deg, #2563eb 0%, #db2777 100%)";

const PALETTE = [
  { bg: "bg-blue-50", text: "text-blue-600" },
  { bg: "bg-amber-50", text: "text-amber-600" },
  { bg: "bg-rose-50", text: "text-rose-600" },
  { bg: "bg-purple-50", text: "text-purple-600" },
  { bg: "bg-green-50", text: "text-green-600" },
  { bg: "bg-orange-50", text: "text-orange-600" },
  { bg: "bg-teal-50", text: "text-teal-600" },
  { bg: "bg-indigo-50", text: "text-indigo-600" },
];

const CATALOG = [
  { id: "masjid", label: "Masjid", category: "Religious", icon: MasjidIcon, keywords: ["mosque", "islamic", "namaz", "prayer"] },
  { id: "temple", label: "Temple", category: "Religious", icon: TempleIcon, keywords: ["mandir", "hindu", "shrine"] },
  { id: "church", label: "Church", category: "Religious", icon: Church, keywords: ["christian", "cathedral", "chapel"] },
  { id: "gurudwara", label: "Gurudwara", category: "Religious", icon: GurudwaraIcon, keywords: ["sikh", "gurdwara", "prayer hall"] },
  { id: "school", label: "School", category: "Civic", icon: GraduationCap, keywords: ["education", "academy"] },
  { id: "college", label: "College", category: "Civic", icon: BookOpen, keywords: ["university", "campus", "higher education"] },
  { id: "hospital", label: "Hospital", category: "Civic", icon: Stethoscope, keywords: ["clinic", "medical", "doctor", "healthcare"] },
  { id: "bus_stop", label: "Bus Stop", category: "Civic", icon: Bus, keywords: ["bus", "transit", "stand"] },
  { id: "metro_station", label: "Metro Station", category: "Civic", icon: TrainFront, keywords: ["train", "subway", "rail", "metro"] },
  { id: "police_station", label: "Police Station", category: "Civic", icon: Shield, keywords: ["cop", "law"] },
  { id: "fire_station", label: "Fire Station", category: "Civic", icon: Flame, keywords: ["firefighter", "emergency"] },
  { id: "airport", label: "Airport", category: "Civic", icon: Plane, keywords: ["flight", "flying", "terminal"] },
  { id: "mall", label: "Mall", category: "Commercial", icon: ShoppingBag, keywords: ["shopping", "shop", "retail", "gym", "fitness"] },
  { id: "bank", label: "Bank", category: "Commercial", icon: Landmark, keywords: ["finance", "money"] },
  { id: "atm", label: "ATM", category: "Commercial", icon: CreditCard, keywords: ["cash", "withdraw", "money"] },
  { id: "park", label: "Park", category: "Commercial", icon: Trees, keywords: ["garden", "playground", "gym", "fitness", "outdoor", "jogging"] },
  { id: "grocery", label: "Grocery / Supermarket", category: "Commercial", icon: ShoppingCart, keywords: ["supermarket", "store", "mart", "kirana"] },
  { id: "petrol_pump", label: "Petrol Pump", category: "Commercial", icon: Fuel, keywords: ["fuel", "gas station", "petrol"] },
  { id: "restaurant", label: "Restaurant", category: "Commercial", icon: UtensilsCrossed, keywords: ["food", "dining", "cafe", "eatery"] },
  { id: "lake", label: "Lake / Waterfront", category: "Commercial", icon: Waves, keywords: ["water", "pond", "waterfront"] },
];

export const AMENITY_ICONS = CATALOG.map((entry, i) => ({ ...entry, ...PALETTE[i % PALETTE.length] }));

export function getAmenityIcon(id) {
  return AMENITY_ICONS.find((a) => a.id === id) || null;
}
