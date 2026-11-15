import { X } from "lucide-react";
import AmenityIconPicker from "./AmenityIconPicker";

export default function AmenityRow({ amenity, onChange, onRemove }) {
  function update(key, value) { onChange({ ...amenity, [key]: value }); }
  return (
    <div className="flex items-start gap-2">
      <div className="w-40 shrink-0">
        <AmenityIconPicker value={amenity.icon} onChange={(icon) => update("icon", icon)} />
      </div>
      <input
        value={amenity.name}
        onChange={(e) => update("name", e.target.value)}
        placeholder="e.g. National Public School"
        className="flex-1 px-3.5 py-2.5 rounded-xl bg-neutral-50 text-sm outline-none focus:ring-2 focus:ring-neutral-900"
      />
      <input
        value={amenity.distance}
        onChange={(e) => update("distance", e.target.value)}
        placeholder="1.2 km"
        className="w-24 shrink-0 px-3.5 py-2.5 rounded-xl bg-neutral-50 text-sm outline-none focus:ring-2 focus:ring-neutral-900"
      />
      <button
        type="button"
        onClick={onRemove}
        className="p-2.5 text-neutral-400 hover:text-rose-600 shrink-0"
        aria-label="Remove amenity"
      >
        <X className="w-4 h-4" />
      </button>
    </div>
  );
}
