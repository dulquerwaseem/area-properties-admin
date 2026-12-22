import { X } from "lucide-react";
import AmenityIconPicker from "./AmenityIconPicker";

export default function AmenityRow({ amenity, onChange, onRemove }) {
  function update(key, value) { onChange({ ...amenity, [key]: value }); }
  return (
    <div className="grid grid-cols-[1fr_4rem_2.75rem] sm:grid-cols-[10rem_1fr_6rem_2.75rem] gap-2">
      <div className="col-span-2 sm:col-span-1">
        <AmenityIconPicker value={amenity.icon} onChange={(icon) => update("icon", icon)} />
      </div>
      <input
        value={amenity.name}
        onChange={(e) => update("name", e.target.value)}
        placeholder="e.g. National Public School"
        className="order-3 sm:order-none min-w-0 px-3.5 py-2.5 rounded-xl bg-neutral-50 text-sm outline-none focus:ring-2 focus:ring-neutral-900"
      />
      <input
        value={amenity.distance}
        onChange={(e) => update("distance", e.target.value)}
        placeholder="1.2 km"
        className="order-4 sm:order-none col-span-2 sm:col-span-1 min-w-0 px-3.5 py-2.5 rounded-xl bg-neutral-50 text-sm outline-none focus:ring-2 focus:ring-neutral-900"
      />
      <button
        type="button"
        onClick={onRemove}
        className="order-2 sm:order-none flex items-center justify-center text-neutral-500 hover:text-rose-600"
        aria-label="Remove amenity"
      >
        <X className="w-4 h-4" />
      </button>
    </div>
  );
}
