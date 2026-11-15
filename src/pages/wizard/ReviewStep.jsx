import { useState } from "react";
import { Building2, ChevronLeft, Landmark, Play, Sparkles, Loader2 } from "lucide-react";
import PillButton from "../../components/PillButton";
import Badge from "../../components/Badge";
import AmenityCard from "../../components/AmenityCard";
import Row from "../../components/Row";
import { formatPrice, buildSlug } from "../../lib/utils";

export default function ReviewStep({ form, media, seo, setSeo, onGenerateSeo, onPublish, onBack, error, phase }) {
  const [seoLoading, setSeoLoading] = useState(false);
  const [seoError, setSeoError] = useState("");
  const busy = phase === "uploading" || phase === "publishing";
  const statusLabel = phase === "uploading" ? "Uploading media…" : phase === "publishing" ? "Publishing…" : "";
  const slug = buildSlug(form.headline || "");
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
  function updateAltText(i, value) {
    setSeo((s) => ({ ...s, altTexts: s.altTexts.map((t, idx) => (idx === i ? value : t)) }));
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6 gap-3 flex-wrap">
        <button onClick={onBack} className="text-sm text-neutral-500 hover:text-neutral-900 flex items-center gap-1">
          <ChevronLeft className="w-4 h-4" /> Back to edit
        </button>
        <div className="flex items-center gap-3">
          {error && <p className="text-sm text-rose-600">{error}</p>}
          {!error && statusLabel && <p className="text-sm text-neutral-500">{statusLabel}</p>}
          <div className="flex gap-2">
            <PillButton onClick={() => onPublish("Draft")} variant="outline" disabled={busy}>Save as draft</PillButton>
            <PillButton onClick={() => onPublish("Published")} variant="dark" disabled={busy}>Publish listing</PillButton>
          </div>
        </div>
      </div>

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
            <span className="text-2xl font-semibold text-neutral-900 tabular-nums">{formatPrice(Number(form.price) || 0)}</span>
            <span className="text-sm text-neutral-400">{form.size} sq.ft · {form.facing} facing</span>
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
              <p className="text-sm text-neutral-400">No amenities added.</p>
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
              <Row label="Price" value={formatPrice(Number(form.price) || 0)} />
              <Row label="Facing" value={form.facing} />
              <Row label="Approval" value={form.approval} />
            </dl>
          </div>

          <div className="rounded-2xl border border-neutral-200 p-5">
            <h3 className="text-sm font-semibold text-neutral-900 mb-3">Listing summary</h3>
            <dl className="space-y-3 text-xs">
              <div>
                <div className="text-neutral-400 mb-0.5">URL slug</div>
                <div className="text-neutral-700 break-all">/property/{slug || "—"}</div>
              </div>
              <div>
                <div className="text-neutral-400 mb-0.5">Media</div>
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
            <p className="text-sm text-neutral-500 mt-0.5">AI-generated meta title, description and photo alt text — review and edit before publishing.</p>
          </div>
          <PillButton onClick={handleGenerateSeo} variant="outline" disabled={seoLoading}>
            {seoLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
            {seo ? "Regenerate SEO" : "Generate SEO"}
          </PillButton>
        </div>

        {seoError && <p className="text-sm text-rose-600 mt-3">{seoError}</p>}

        {seo && (
          <div className="mt-6 max-w-2xl space-y-5">
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs text-neutral-400">Meta title</label>
                <span className={`text-xs ${seo.metaTitle.length > 60 ? "text-rose-500" : "text-neutral-400"}`}>{seo.metaTitle.length}/60</span>
              </div>
              <input
                value={seo.metaTitle}
                onChange={(e) => updateSeoField("metaTitle", e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-neutral-50 text-sm outline-none focus:ring-2 focus:ring-neutral-900"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs text-neutral-400">Meta description</label>
                <span className={`text-xs ${seo.metaDescription.length > 160 ? "text-rose-500" : "text-neutral-400"}`}>{seo.metaDescription.length}/160</span>
              </div>
              <textarea
                value={seo.metaDescription}
                onChange={(e) => updateSeoField("metaDescription", e.target.value)}
                rows={2}
                className="w-full px-3.5 py-2.5 rounded-xl bg-neutral-50 text-sm outline-none focus:ring-2 focus:ring-neutral-900 resize-none"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs text-neutral-400">Social share description (og:description)</label>
                <span className={`text-xs ${seo.ogDescription.length > 200 ? "text-rose-500" : "text-neutral-400"}`}>{seo.ogDescription.length}/200</span>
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
                <label className="block text-xs text-neutral-400 mb-2">Photo alt text</label>
                <div className="space-y-2">
                  {photos.map((m, i) => (
                    <div key={i} className="flex items-center gap-3">
                      <img src={m.src} className="w-14 h-14 rounded-lg object-cover shrink-0 bg-neutral-100" alt="" />
                      <input
                        value={seo.altTexts[i] || ""}
                        onChange={(e) => updateAltText(i, e.target.value)}
                        placeholder={`Alt text for photo ${i + 1}`}
                        className="flex-1 px-3.5 py-2.5 rounded-xl bg-neutral-50 text-sm outline-none focus:ring-2 focus:ring-neutral-900"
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
