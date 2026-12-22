import { useState } from "react";
import { MapPin, ImagePlus, Plus, Loader2 } from "lucide-react";
import Field from "../../components/Field";
import PillButton from "../../components/PillButton";
import AmenityRow from "../../components/AmenityRow";
import { inputCls } from "../../lib/inputCls";
import {
  sortMedia, resizeImageToWebp, canPlayVideo, MAX_VIDEO_MB, linkPrices, isRateType, formatPrice, formatRate,
} from "../../lib/utils";
import MediaTile from "./MediaTile";

const MAX_AMENITIES = 5;

// Returns the file ready for upload, or throws the reason it can't be used.
async function prepareFile(file) {
  if (file.type.startsWith("video/")) {
    const size = file.size / 1024 / 1024;
    if (size > MAX_VIDEO_MB) {
      throw new Error(`"${file.name}" is ${Math.round(size)} MB. A video can be ${MAX_VIDEO_MB} MB at most, or the page gets slow on phones. Save a smaller copy (720p is enough) and add that.`);
    }
    if (!(await canPlayVideo(file))) {
      throw new Error(`"${file.name}" can't be played in a browser. Save it as an MP4 video and add that.`);
    }
    return { type: "video", file };
  }
  try {
    return { type: "image", file: await resizeImageToWebp(file), alt: "" };
  } catch {
    throw new Error(`"${file.name}" can't be opened here. If it is an iPhone photo (HEIC), add it from your iPhone or save it as JPG first.`);
  }
}

export default function DetailsStep({ form, setForm, media, setMedia, onContinue, error }) {
  const [adding, setAdding] = useState(false);
  const [mediaErrors, setMediaErrors] = useState([]);

  function update(key, value) { setForm((f) => ({ ...f, [key]: value })); }
  function updateNumbers(change) { setForm((f) => linkPrices({ ...f, ...change })); }

  async function handleMediaUpload(e) {
    const files = Array.from(e.target.files || []);
    e.target.value = "";
    const problems = [];
    setMediaErrors([]);
    setAdding(true);
    for (const file of files) {
      try {
        const item = await prepareFile(file);
        item.src = URL.createObjectURL(item.file);
        setMedia((prev) => sortMedia([...prev, item]));
      } catch (err) {
        problems.push(err.message);
      }
    }
    setMediaErrors(problems);
    setAdding(false);
  }
  function removeMedia(i) { setMedia((list) => list.filter((_, idx) => idx !== i)); }
  function moveMedia(from, to) {
    setMedia((list) => {
      const next = [...list];
      next.splice(to, 0, ...next.splice(from, 1));
      return next;
    });
  }
  const photoCount = media.filter((m) => m.type === "image").length;
  const showBhk = form.type === "Villa" || form.type === "Flat";

  function updateAmenity(i, next) {
    setForm((f) => ({ ...f, amenities: f.amenities.map((a, idx) => (idx === i ? next : a)) }));
  }
  function addAmenity() {
    if (form.amenities.length >= MAX_AMENITIES) return;
    setForm((f) => ({ ...f, amenities: [...f.amenities, { icon: "", name: "", distance: "" }] }));
  }
  function removeAmenity(i) {
    setForm((f) => ({ ...f, amenities: f.amenities.filter((_, idx) => idx !== i) }));
  }

  return (
    <div className="max-w-2xl">
      <Field label="Headline">
        <input
          value={form.headline}
          onChange={(e) => update("headline", e.target.value)}
          placeholder="e.g. 30x40 BDA corner site in Yelahanka New Town"
          className={inputCls}
        />
      </Field>

      <div className="mt-6">
        <Field label="Description">
          <textarea
            value={form.description}
            onChange={(e) => update("description", e.target.value)}
            rows={4}
            placeholder="Describe the property — location, condition, title status, anything a buyer should know."
            className={`${inputCls} resize-none`}
          />
        </Field>
      </div>

      <div className="mt-6">
        <Field label="Property location">
          <div className="flex items-center gap-2 px-3.5 rounded-xl bg-neutral-50 focus-within:ring-2 focus-within:ring-neutral-900">
            <MapPin className="w-4 h-4 text-neutral-400 shrink-0" />
            <input value={form.locality} onChange={(e) => update("locality", e.target.value)} placeholder="e.g. Whitefield, Bengaluru" className="bg-transparent outline-none text-sm w-full py-2.5" />
          </div>
        </Field>
      </div>

      <div className="mt-6">
        <Field label="Photos & videos">
          <label className="cursor-pointer rounded-2xl border-2 border-dashed border-neutral-200 hover:border-neutral-400 focus-within:border-blue-600 transition-colors flex flex-col items-center justify-center gap-2 py-10 px-4 text-center">
            <input type="file" accept="image/*,video/*" multiple className="sr-only" disabled={adding} onChange={handleMediaUpload} />
            {adding ? <Loader2 className="w-6 h-6 text-neutral-400 animate-spin" /> : <ImagePlus className="w-6 h-6 text-neutral-400" />}
            <div className="text-sm text-neutral-600">{adding ? "Adding…" : "Add photos or a walkthrough video"}</div>
            <div className="text-xs text-neutral-500">Photos come first, then videos. Videos up to {MAX_VIDEO_MB} MB.</div>
          </label>
          {mediaErrors.map((message) => <p key={message} role="alert" className="text-sm text-rose-600 mt-3">{message}</p>)}
          {media.length > 0 && (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mt-3">
              {media.map((m, i) => (
                <MediaTile
                  key={m.src}
                  item={m}
                  name={m.type === "video" ? `video ${i - photoCount + 1}` : `photo ${i + 1}`}
                  isMain={m.type === "image" && i === 0}
                  canMoveBack={media[i - 1]?.type === m.type}
                  canMoveOn={media[i + 1]?.type === m.type}
                  onMove={(step) => moveMedia(i, i + step)}
                  onMakeMain={() => moveMedia(i, 0)}
                  onRemove={() => removeMedia(i)}
                />
              ))}
            </div>
          )}
        </Field>
      </div>

      <div className="mt-6">
        <Field label="Property type">
          <select value={form.type} onChange={(e) => update("type", e.target.value)} className={inputCls}>
            {["Plot", "Villa", "Flat", "Commercial"].map((t) => <option key={t}>{t}</option>)}
          </select>
        </Field>
      </div>

      <div className="grid grid-cols-2 gap-4 mt-4">
        {showBhk && (
          <Field label="Configuration">
            <select value={form.bhk} onChange={(e) => update("bhk", e.target.value)} className={inputCls}>
              {[1, 2, 3, 4, 5].map((n) => <option key={n} value={n}>{n} BHK</option>)}
            </select>
          </Field>
        )}
        <Field label="Facing">
          <select value={form.facing} onChange={(e) => update("facing", e.target.value)} className={inputCls}>
            {["East", "West", "North", "South", "North-East", "North-West", "South-East", "South-West"].map((f) => <option key={f}>{f}</option>)}
          </select>
        </Field>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 mt-4">
        <Field label="Size (sq.ft)">
          <NumberInput value={form.size} onChange={(size) => updateNumbers({ size })} placeholder="1200" />
        </Field>
        <Field label="Price per sq.ft (₹)">
          <NumberInput value={form.rate} onChange={(rate) => updateNumbers({ rate, priceFrom: "rate" })} placeholder="15500" />
        </Field>
        <Field label="Total price (₹)">
          <NumberInput value={form.price} onChange={(price) => updateNumbers({ price, priceFrom: "total" })} placeholder="18600000" />
        </Field>
      </div>
      <p className="text-xs text-neutral-500 mt-2">
        {Number(form.price) > 0 && Number(form.size) > 0
          ? isRateType(form.type)
            ? `Your website shows ${formatRate(form.price, form.size)}. The total, ${formatPrice(Number(form.price))}, is not shown to buyers.`
            : `Your website shows ${formatPrice(Number(form.price))} and ${formatRate(form.price, form.size)}.`
          : "Type one of the two prices. The other one is worked out from the size."}
      </p>

      <div className="grid grid-cols-2 gap-4 mt-4">
        <Field label="Approval / authority">
          <select value={form.approval} onChange={(e) => update("approval", e.target.value)} className={inputCls}>
            {["BDA Site", "BMRDA Approved", "BBMP Khata", "BBMP A Khata"].map((a) => <option key={a}>{a}</option>)}
          </select>
        </Field>
        <Field label="Project / layout (optional)">
          <input value={form.project} onChange={(e) => update("project", e.target.value)} placeholder="e.g. Prestige Whistling Palms" className={inputCls} />
        </Field>
      </div>

      <div className="mt-6">
        <Field label={`Amenities (${form.amenities.length}/${MAX_AMENITIES})`}>
          <div className="space-y-2">
            {form.amenities.map((a, i) => (
              <AmenityRow
                key={i}
                amenity={a}
                onChange={(next) => updateAmenity(i, next)}
                onRemove={() => removeAmenity(i)}
              />
            ))}
          </div>
          {form.amenities.length < MAX_AMENITIES && (
            <button
              type="button"
              onClick={addAmenity}
              className="mt-1 min-h-11 inline-flex items-center gap-1.5 text-sm font-medium text-neutral-700 hover:text-neutral-900"
            >
              <Plus className="w-4 h-4" /> Add amenity
            </button>
          )}
        </Field>
      </div>

      {error && <p role="alert" className="text-sm text-rose-600 mt-4">{error}</p>}

      <PillButton onClick={onContinue} disabled={adding} className="mt-8 w-full sm:w-auto">
        Continue to review
      </PillButton>
    </div>
  );
}

// Scrolling with the mouse over a number field would change the number, so it lets go of the field first.
function NumberInput({ value, onChange, placeholder }) {
  return (
    <input
      type="number"
      min="0"
      step="any"
      inputMode="decimal"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      onWheel={(e) => e.currentTarget.blur()}
      placeholder={placeholder}
      className={inputCls}
    />
  );
}
