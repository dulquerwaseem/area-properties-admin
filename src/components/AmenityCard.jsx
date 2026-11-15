import { MapPin } from "lucide-react";
import { getAmenityIcon } from "../lib/constants";

export default function AmenityCard({ a }) {
  const entry = getAmenityIcon(a.icon);
  const Icon = entry?.icon || MapPin;
  const bg = entry?.bg || "bg-neutral-100";
  const text = entry?.text || "text-neutral-500";
  return (
    <div className={`rounded-2xl aspect-square p-3 flex flex-col items-center justify-center text-center gap-1.5 ${bg}`}>
      <div className="w-9 h-9 rounded-full bg-white flex items-center justify-center shrink-0">
        <Icon className={`w-4 h-4 ${text}`} />
      </div>
      <div className="min-w-0">
        <div className="text-xs font-medium text-neutral-900 leading-snug line-clamp-2">{a.name}</div>
        <div className={`text-xs font-medium mt-0.5 ${text}`}>{a.distance}</div>
      </div>
    </div>
  );
}
