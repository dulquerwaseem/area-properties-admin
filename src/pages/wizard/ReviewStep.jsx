import { useState } from "react";
import { Building2, ChevronLeft, Eye, Landmark, Play, Sparkles, Loader2 } from "lucide-react";
import PillButton from "../../components/PillButton";
import Badge from "../../components/Badge";
import AmenityCard from "../../components/AmenityCard";
import Row from "../../components/Row";
import ConfirmDialog from "../../components/ConfirmDialog";
import { formatPrice, formatRate, isRateType } from "../../lib/utils";

export default function ReviewStep({
  form, media, setMedia, seo, setSeo, savedStatus, slug, newSlug, onUseNewSlug, onGenerateSeo, onPreview, onSave, onBack, error, progress,
}) {
  const [seoLoading, setSeoLoading] = useState(false);
  const [seoError, setSeoError] = useState("");
  const [confirmOff, setConfirmOff] = useState(false);
  const busy = !!progress || seoLoading;
  const live = savedStatus === "Published";
  const price = Number(form.price);
  const rate = formatRate(price, Number(form.size));
  const [mainPrice, otherPrice] = isRateType(form.type)
    ? [rate, `Total ${formatPrice(price)}, not shown to buyers`]
    : [formatPrice(price), rate];
  const amenities = form.amenities.filter((a) => a.name.trim());
  const photos = media.filter((m) => m.type === "image");
  const photoCount = photos.length;
  const videoCount = media.filter((m) => m.type === "video").length;

  async function handleGenerateSeo() {
    setSeoError("");
    setSeoLoading(true);
    try {
      await onGenerateSeo();
    } catch (err) {
      setSeoError(err.message || "Something went wrong generating SEO metadata.");
    } finally {
      setSeoLoading(false);
    }
  }

  function updateSeoField(key, value) {
    setSeo((s) => ({ ...s, [key]: value }));
  }
  function updateAltText(photo, alt) {
    setMedia((list) => list.map((m) => (m.src === photo.src ? { ...m, alt } : m)));
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6 gap-3 flex-wrap">
        <button onClick={onBack} disabled={busy} className="min-h-11 text-sm text-neutral-500 hover:text-neutral-900 flex items-center gap-1 disabled:opacity-50">
          <ChevronLeft className="w-4 h-4" /> Back to edit
        </button>
        <div className="grid grid-cols-2 sm:flex gap-2 w-full sm:w-auto">
          <PillButton onClick={onPreview} variant="outline" disabled={busy} className={live ? "" : "col-span-2"}><Eye className="w-4 h-4" /> Preview</PillButton>
          {live ? (
            <>
              <PillButton onClick={() => setConfirmOff(true)} variant="outline" disabled={busy}>Take off website</PillButton>
              <PillButton onClick={() => onSave("Published")} disabled={busy} className="col-span-2">Save changes</PillButton>
            </>
          ) : (
            <>
              <PillButton onClick={() => onSave("Draft")} variant="outline" disabled={busy}>Save as draft</PillButton>
              <PillButton onClick={() => onSave("Published")} disabled={busy}>Publish listing</PillButton>
            </>
          )}
        </div>
      </div>

      {error && <p role="alert" className="text-sm text-rose-600 mb-6">{error}</p>}
      {progress && (
        <div role="status" className="mb-6">
          <div className="flex justify-between text-sm text-neutral-600">
            <span>{progress.label}</span>
            {progress.percent !== undefined && <span className="tabular-nums">{progress.percent}%</span>}
          </div>
          {progress.percent !== undefined && (
            <div className="h-2 rounded-full bg-neutral-100 mt-2 overflow-hidden">
              <div className="h-full rounded-full bg-blue-600 transition-[width]" style={{ width: `${progress.percent}%` }} />
            </div>
          )}
        </div>
      )}
      {confirmOff && (
        <ConfirmDialog
          title="Take this off your website?"
          confirmLabel="Take off website"
          cancelLabel="Keep it on"
          onConfirm={() => { setConfirmOff(false); onSave("Draft"); }}
          onCancel={() => setConfirmOff(false)}
        >
          Buyers can't see it any more, and links you have shared stop working. It stays here as a draft, so you can publish it again later.
        </ConfirmDialog>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2">
          {media.length > 0 ? (
            <div className="grid grid-cols-4 gap-2 mb-6">
              {media.map((m, i) => (
                <div key={i} className={`relative rounded-xl overflow-hidden bg-neutral-100 ${i === 0 ? "col-span-4 h-56" : "aspect-square"}`}>
                  {m.type === "video" ? (
                    <>
                      <video src={m.src} className="w-full h-full object-cover" muted />
                      <div className="absolute inset-0 flex items-center justify-center" style={{ backgroundColor: "rgba(0,0,0,0.25)" }}>
                        <div className={`${i === 0 ? "w-12 h-12" : "w-7 h-7"} rounded-full bg-white flex items-center justify-center`}>
                          <Play className={i === 0 ? "w-5 h-5 text-neutral-900" : "w-3.5 h-3.5 text-neutral-900"} fill="currentColor" />
                        </div>
                      </div>
                    </>
                  ) : (
                    <img src={m.src} className="w-full h-full object-cover" alt="" />
                  )}
                </div>
              ))}
            </div>
          ) : (
            <div className="h-56 rounded-2xl bg-neutral-100 flex items-center justify-center text-neutral-300 mb-6">
              <Building2 className="w-12 h-12" />
            </div>
          )}

          <h2 className="text-xl font-semibold text-neutral-900 mb-4">{form.headline || "Untitled listing"}</h2>

          <div className="flex flex-wrap gap-2 mb-5">
            <Badge icon={Landmark}>{form.approval}</Badge>
            <Badge>{form.locality}</Badge>
          </div>

          <div className="flex items-baseline gap-3 pb-5 border-b border-neutral-100">
            <span className="text-2xl font-semibold text-neutral-900 tabular-nums">{mainPrice}</span>
            <span className="text-sm text-neutral-500">{form.size} sq.ft · {form.facing} facing</span>
          </div>

          <div className="mt-6 py-5 border-b border-neutral-100">
            <h3 className="text-sm font-medium text-neutral-900 mb-2">Description</h3>
            <p className="text-sm text-neutral-700 leading-relaxed whitespace-pre-line">{form.description || "No description added."}</p>
          </div>

          <div className="mt-6">
            <h3 className="text-sm font-medium text-neutral-900 mb-3">Amenities</h3>
            {amenities.length > 0 ? (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {amenities.map((a, i) => <AmenityCard key={i} a={a} />)}
              </div>
            ) : (
              <p className="text-sm text-neutral-500">No amenities added.</p>
            )}
          </div>
        </div>

        <div>
          <div className="rounded-2xl bg-neutral-100 p-5 mb-4">
            <h3 className="text-sm font-semibold text-neutral-900 mb-3">Submitted facts</h3>
            <dl className="space-y-2 text-sm">
              <Row label="Location" value={form.locality} />
              <Row label="Type" value={`${form.type}${form.bhk && (form.type === "Villa" || form.type === "Flat") ? ` · ${form.bhk} BHK` : ""}`} />
              <Row label="Size" value={`${form.size} sq.ft`} />
              <Row label="Price" value={mainPrice} />
              <Row label="" value={<span className="text-xs font-normal text-neutral-500">{otherPrice}</span>} />
              <Row label="Facing" value={form.facing} />
              <Row label="Approval" value={form.approval} />
            </dl>
          </div>

          <div className="rounded-2xl border border-neutral-200 p-5">
            <h3 className="text-sm font-semibold text-neutral-900 mb-3">Listing summary</h3>
            <dl className="space-y-3 text-xs">
              <div>
                <div className="text-neutral-500 mb-0.5">Web address</div>
                <div className="text-neutral-700 break-all">areaproperties.in/property/{slug}</div>
                {live && <div className="text-neutral-500 mt-1">Stays the same when you change the headline, so shared links and Google keep working.</div>}
                {newSlug && (
                  <button onClick={onUseNewSlug} disabled={busy} className="mt-1 min-h-11 text-left font-medium text-blue-700">
                    Change it to match the new headline
                  </button>
                )}
              </div>
              <div>
                <div className="text-neutral-500 mb-0.5">Photos and videos</div>
                <div className="text-neutral-700">
                  {photoCount} photo{photoCount !== 1 ? "s" : ""}
                  {videoCount > 0 && `, ${videoCount} video${videoCount !== 1 ? "s" : ""}`}
                </div>
              </div>
            </dl>
          </div>
        </div>
      </div>

      <div className="mt-10 pt-8 border-t border-neutral-100">
        <div className="flex items-center justify-between mb-1 gap-3 flex-wrap">
          <div>
            <h3 className="text-lg font-semibold text-neutral-900">SEO metadata</h3>
            <p className="text-sm text-neutral-500 mt-0.5">The texts Google and WhatsApp show. AI writes them from your listing; read them before you save.</p>
          </div>
          <PillButton onClick={handleGenerateSeo} variant="outline" disabled={busy}>
            {seoLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
            {seo ? "Regenerate SEO" : "Generate SEO"}
          </PillButton>
        </div>

        {seoError && <p className="text-sm text-rose-600 mt-3">{seoError}</p>}

        {seo && (
          <div className="mt-6 max-w-2xl space-y-5">
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs text-neutral-500">Meta title</label>
                <span className={`text-xs ${seo.metaTitle.length > 60 ? "text-rose-600" : "text-neutral-500"}`}>{seo.metaTitle.length}/60</span>
              </div>
              <input
                value={seo.metaTitle}
                placeholder="Same as the headline"
                onChange={(e) => updateSeoField("metaTitle", e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-neutral-50 text-sm outline-none focus:ring-2 focus:ring-neutral-900"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs text-neutral-500">Meta description</label>
                <span className={`text-xs ${seo.metaDescription.length > 160 ? "text-rose-600" : "text-neutral-500"}`}>{seo.metaDescription.length}/160</span>
              </div>
              <textarea
                value={seo.metaDescription}
                placeholder="Same as the description"
                onChange={(e) => updateSeoField("metaDescription", e.target.value)}
                rows={2}
                className="w-full px-3.5 py-2.5 rounded-xl bg-neutral-50 text-sm outline-none focus:ring-2 focus:ring-neutral-900 resize-none"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs text-neutral-500">Social share description (og:description)</label>
                <span className={`text-xs ${seo.ogDescription.length > 200 ? "text-rose-600" : "text-neutral-500"}`}>{seo.ogDescription.length}/200</span>
              </div>
              <textarea
                value={seo.ogDescription}
                onChange={(e) => updateSeoField("ogDescription", e.target.value)}
                rows={2}
                className="w-full px-3.5 py-2.5 rounded-xl bg-neutral-50 text-sm outline-none focus:ring-2 focus:ring-neutral-900 resize-none"
              />
            </div>

            {photoCount > 0 && (
              <div>
                <label className="block text-xs text-neutral-400 mb-2">Photo descriptions (for Google and blind visitors)</label>
                <div className="space-y-2">
                  {photos.map((m, i) => (
                    <div key={m.src} className="flex items-center gap-3">
                      <img src={m.src} className="w-14 h-14 rounded-lg object-cover shrink-0 bg-neutral-100" alt="" />
                      <input
                        value={m.alt}
                        onChange={(e) => updateAltText(m, e.target.value)}
                        placeholder={`What photo ${i + 1} shows`}
                        className="flex-1 min-w-0 px-3.5 py-2.5 rounded-xl bg-neutral-50 text-sm outline-none focus:ring-2 focus:ring-neutral-900"
                      />
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
