import { useEffect, useRef, useState } from "react";
import PillButton from "./PillButton";
import WhatsAppIcon from "./WhatsAppIcon";
import { shareMessage, sharePhotoUrl, whatsAppLink, whatsAppNumber } from "../lib/share";

export default function ShareDialog({ listing, onClose }) {
  const ref = useRef(null);
  const [phone, setPhone] = useState("");
  const [wrong, setWrong] = useState(false);
  const [photoReady, setPhotoReady] = useState(Boolean(sharePhotoUrl(listing)));
  const number = whatsAppNumber(phone);

  useEffect(() => {
    if (!ref.current.open) ref.current.showModal();
  }, []);

  function handleOpen(e) {
    if (number === null) {
      e.preventDefault();
      setWrong(true);
    } else {
      setTimeout(onClose, 500); // after WhatsApp has opened
    }
  }

  return (
    <dialog
      ref={ref}
      onCancel={(e) => { e.preventDefault(); onClose(); }}
      className="w-[calc(100%-2rem)] max-w-md rounded-2xl p-6 text-neutral-900 backdrop:bg-black/40"
    >
      <h2 className="text-lg font-semibold">Share on WhatsApp</h2>

      <label htmlFor="share-phone" className="block text-sm font-medium mt-4 mb-1.5">Buyer's number (optional)</label>
      <input
        id="share-phone"
        type="tel"
        inputMode="tel"
        autoComplete="off"
        value={phone}
        onChange={(e) => { setPhone(e.target.value); setWrong(false); }}
        placeholder="e.g. 98765 43210"
        aria-describedby="share-phone-help"
        className="w-full rounded-xl bg-neutral-100 px-4 min-h-11 text-sm outline-none focus:ring-2 focus:ring-blue-500"
      />
      <p id="share-phone-help" role={wrong ? "alert" : undefined} className={`text-xs mt-1.5 ${wrong ? "text-rose-600" : "text-neutral-500"}`}>
        {wrong ? "This number doesn't look right. For a foreign number, start with + and the country code." : "Leave it empty to choose the chat in WhatsApp."}
      </p>

      <div className="rounded-2xl bg-emerald-50 p-3 mt-4">
        {photoReady ? (
          <img src={sharePhotoUrl(listing)} alt="Photo shown with the link" onError={() => setPhotoReady(false)} className="w-full aspect-[1200/630] object-cover rounded-xl bg-neutral-200" />
        ) : (
          <p className="text-xs text-amber-800 bg-amber-50 rounded-xl px-3 py-2">
            {listing.photos?.length > 0
              ? "The photo isn't ready to show in WhatsApp yet. It takes up to 30 minutes after you publish or change photos, and overnight changes are ready by 8 AM."
              : "This property has no photo, so WhatsApp shows your logo."}
          </p>
        )}
        <p className="text-sm text-neutral-800 whitespace-pre-line break-words mt-3">{shareMessage(listing).replaceAll("*", "")}</p>
      </div>

      <div className="sticky bottom-0 flex flex-row-reverse sm:justify-start gap-2 -mx-6 -mb-6 mt-3 px-6 py-4 bg-white">
        <a
          href={whatsAppLink(listing, number || "")}
          target="_blank"
          rel="noopener noreferrer"
          onClick={handleOpen}
          className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 rounded-full font-medium text-sm px-5 min-h-11 text-white bg-[#178741] hover:bg-[#13733a] transition"
        >
          <WhatsAppIcon className="w-4 h-4" /> Open WhatsApp
        </a>
        <PillButton variant="outline" onClick={onClose}>Cancel</PillButton>
      </div>
    </dialog>
  );
}
