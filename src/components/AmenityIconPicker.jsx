import { useEffect, useRef, useState } from "react";
import { ChevronDown, Search, MapPin } from "lucide-react";
import { AMENITY_ICONS, getAmenityIcon } from "../lib/constants";

const FALLBACK_IDS = ["park", "mall", "bus_stop", "school", "hospital"];

function matches(entry, query) {
  return (
    entry.label.toLowerCase().includes(query) ||
    entry.id.includes(query) ||
    entry.keywords.some((k) => k.includes(query))
  );
}

export default function AmenityIconPicker({ value, onChange }) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const containerRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    function onClickOutside(e) {
      if (containerRef.current && !containerRef.current.contains(e.target)) setOpen(false);
    }
    document.addEventListener("mousedown", onClickOutside);
    return () => document.removeEventListener("mousedown", onClickOutside);
  }, []);

  useEffect(() => {
    if (open) inputRef.current?.focus();
  }, [open]);

  const q = query.trim().toLowerCase();
  const filtered = q ? AMENITY_ICONS.filter((entry) => matches(entry, q)) : AMENITY_ICONS;
  const noExactMatch = q && filtered.length === 0;
  const results = noExactMatch
    ? AMENITY_ICONS.filter((entry) => FALLBACK_IDS.includes(entry.id))
    : filtered;

  const selected = getAmenityIcon(value);
  const SelectedIcon = selected?.icon || MapPin;

  function select(id) {
    onChange(id);
    setOpen(false);
    setQuery("");
  }

  const groups = q
    ? [{ label: null, items: results }]
    : ["Religious", "Civic", "Commercial"].map((category) => ({
        label: category,
        items: results.filter((entry) => entry.category === category),
      }));

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="w-full flex items-center gap-2 px-3 py-2.5 rounded-xl bg-neutral-50 text-sm text-left"
      >
        <span className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 ${selected?.bg || "bg-neutral-200"}`}>
          <SelectedIcon className={`w-3.5 h-3.5 ${selected?.text || "text-neutral-500"}`} />
        </span>
        <span className={`flex-1 truncate ${selected ? "text-neutral-900" : "text-neutral-400"}`}>
          {selected ? selected.label : "Select icon"}
        </span>
        <ChevronDown className="w-4 h-4 text-neutral-400 shrink-0" />
      </button>

      {open && (
        <div className="absolute z-20 mt-1 w-72 rounded-xl border border-neutral-200 bg-white shadow-lg overflow-hidden">
          <div className="flex items-center gap-2 px-3 py-2 border-b border-neutral-100">
            <Search className="w-3.5 h-3.5 text-neutral-400 shrink-0" />
            <input
              ref={inputRef}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search amenities…"
              className="w-full outline-none text-sm bg-transparent"
            />
          </div>
          <div className="max-h-56 overflow-y-auto py-1">
            {noExactMatch && (
              <div className="px-3 py-1.5 text-xs text-neutral-400">No exact match — closest available</div>
            )}
            {groups.map((group) => (
              group.items.length > 0 && (
                <div key={group.label || "results"}>
                  {group.label && (
                    <div className="px-3 pt-2 pb-1 text-xs font-medium text-neutral-400">{group.label}</div>
                  )}
                  {group.items.map((entry) => {
                    const Icon = entry.icon;
                    return (
                      <button
                        key={entry.id}
                        type="button"
                        onClick={() => select(entry.id)}
                        className="w-full flex items-center gap-2.5 px-3 py-2 text-sm text-left hover:bg-neutral-50"
                      >
                        <span className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 ${entry.bg}`}>
                          <Icon className={`w-3.5 h-3.5 ${entry.text}`} />
                        </span>
                        <span className="text-neutral-800">{entry.label}</span>
                      </button>
                    );
                  })}
                </div>
              )
            ))}
            {results.length === 0 && (
              <div className="px-3 py-4 text-sm text-neutral-400 text-center">No icons found</div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
