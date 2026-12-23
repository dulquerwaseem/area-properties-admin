import { useEffect, useRef, useState } from "react";
import { X } from "lucide-react";

const SITE_URL = import.meta.env.VITE_SITE_URL || "https://areaproperties.in";

// Shows a listing exactly as the website would, without publishing it. The website's own
// /preview page runs inside this window and is handed the listing directly.
export default function PreviewOverlay({ listing, onClose }) {
  const frame = useRef(null);
  const [state, setState] = useState("loading");

  useEffect(() => {
    function answer(e) {
      if (e.origin !== SITE_URL || e.source !== frame.current?.contentWindow || e.data?.type !== "preview-ready") return;
      e.source.postMessage({ type: "preview-listing", listing }, SITE_URL);
      setState("shown");
    }
    function closeOnEscape(e) { if (e.key === "Escape") onClose(); }
    window.addEventListener("message", answer);
    window.addEventListener("keydown", closeOnEscape);
    const timer = setTimeout(() => setState((s) => (s === "loading" ? "failed" : s)), 15000);
    return () => {
      window.removeEventListener("message", answer);
      window.removeEventListener("keydown", closeOnEscape);
      clearTimeout(timer);
    };
  }, [listing, onClose]);

  return (
    <div role="dialog" aria-modal="true" aria-label="Preview" className="fixed inset-0 z-[60] flex flex-col bg-white pb-[env(safe-area-inset-bottom)]">
      <div className="flex items-center justify-between gap-3 px-4 py-2 pt-[calc(0.5rem+env(safe-area-inset-top))] border-b border-neutral-200 bg-blue-50">
        <p className="text-sm text-blue-900"><span className="font-semibold">Preview.</span> Only you can see this.</p>
        <button autoFocus onClick={onClose} className="inline-flex items-center gap-1.5 min-h-11 px-3 text-sm font-medium text-blue-900">
          <X className="w-4 h-4" /> Close
        </button>
      </div>
      {state === "failed" && (
        <p className="p-6 text-sm text-rose-600">The preview didn't load. Check your connection, close this and try again.</p>
      )}
      <iframe ref={frame} src={`${SITE_URL}/preview`} title="Listing preview" className="flex-1 w-full" />
    </div>
  );
}
