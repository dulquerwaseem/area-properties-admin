import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useBeforeUnload, useBlocker, useNavigate } from "react-router-dom";
import DetailsStep from "./wizard/DetailsStep";
import ReviewStep from "./wizard/ReviewStep";
import ConfirmDialog from "../components/ConfirmDialog";
import PreviewOverlay from "../components/PreviewOverlay";
import { allMedia, createListing, getListing, removeMedia, updateListing, uploadMedia } from "../lib/listings";
import { buildSlug, rateFor } from "../lib/utils";
import { generateSeo } from "../lib/generateSeo";

const EMPTY_FORM = {
  headline: "",
  description: "",
  locality: "",
  type: "Plot",
  bhk: "2",
  facing: "East",
  size: "",
  rate: "",
  price: "",
  priceFrom: "rate", // which of the two prices was typed; the other one follows it
  approval: "BDA Site",
  project: "",
  amenities: [{ icon: "", name: "", distance: "" }],
};

// We always say "BDA Site". Listings saved earlier may still hold the old "BDA Approved" / "BDA Allotted".
function approvalLabel(saved) {
  return !saved || saved === "BDA Approved" || saved === "BDA Allotted" ? "BDA Site" : saved;
}

function formFromRow(row) {
  return {
    headline: row.title || "",
    description: row.description || "",
    locality: row.locality || "",
    type: row.property_type || "Plot",
    bhk: row.bhk ? String(row.bhk) : "2",
    facing: row.facing || "East",
    size: row.area_sqft ? String(row.area_sqft) : "",
    rate: row.area_sqft && row.price_amount ? rateFor(row.price_amount, row.area_sqft) : "",
    price: row.price_amount ? String(row.price_amount) : "",
    priceFrom: row.property_type === "Plot" ? "rate" : "total",
    approval: approvalLabel(row.approval),
    project: row.project || "",
    amenities: row.amenities?.length
      ? row.amenities.map((a) => ({ icon: a.icon || a.type || "", name: a.name || "", distance: a.distance || "" }))
      : [{ icon: "", name: "", distance: "" }],
  };
}

// Every photo carries its own description, so it stays with the photo when others are moved or removed.
function mediaFromRow(row) {
  return [
    ...(row.photos || []).map((url, i) => ({ type: "image", src: url, url, alt: row.photo_alt_texts?.[i] || "" })),
    ...(row.videos || []).map((url) => ({ type: "video", src: url, url })),
  ];
}

// Without its own search texts a listing is saved with its headline and description in their
// place. Those are left out here, so that they keep following the headline and description.
function seoFromRow(row) {
  const seo = {
    metaTitle: row.meta_title && row.meta_title !== row.title ? row.meta_title : "",
    metaDescription: row.meta_description && row.meta_description !== row.description ? row.meta_description : "",
    ogDescription: row.og_description || "",
  };
  const hasPhotoTexts = (row.photo_alt_texts || []).some(Boolean);
  return seo.metaTitle || seo.metaDescription || seo.ogDescription || hasPhotoTexts ? seo : null;
}

export default function WizardPage({ listingId }) {
  const navigate = useNavigate();
  const [step, setStep] = useState("details");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(!!listingId);
  const [loadError, setLoadError] = useState("");
  const [saved, setSaved] = useState(null); // the listing as it is in the database
  const [savedSlug, setSavedSlug] = useState("");
  const [form, setForm] = useState(EMPTY_FORM);
  const [media, setMedia] = useState([]);
  const [seo, setSeo] = useState(null);
  const [progress, setProgress] = useState(null);
  const [preview, setPreview] = useState(null);
  const [start, setStart] = useState(null);
  const leaving = useRef(false);

  // The web address is made from the headline once. After that it stays, because
  // shared links and Google use it.
  const slug = saved ? savedSlug : buildSlug(form.headline);
  const headlineSlug = buildSlug(form.headline);

  useEffect(() => {
    if (!listingId) return;
    let active = true;
    getListing(listingId)
      .then((row) => {
        if (!active) return;
        setSaved(row);
        setSavedSlug(row.slug);
        setForm(formFromRow(row));
        setMedia(mediaFromRow(row));
        setSeo(seoFromRow(row));
      })
      .catch((err) => { if (active) setLoadError(err.message); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [listingId]);

  // Anything different from how the page started counts as unsaved.
  const current = useMemo(
    () => JSON.stringify([form, media.map((m) => [m.src, m.alt]), seo, savedSlug]),
    [form, media, seo, savedSlug]
  );
  useEffect(() => { if (!loading) setStart(current); }, [loading]);
  const unsaved = start !== null && current !== start;

  const blocker = useBlocker(({ currentLocation, nextLocation }) =>
    unsaved && !leaving.current && currentLocation.pathname !== nextLocation.pathname);
  useBeforeUnload(useCallback((e) => { if (unsaved) e.preventDefault(); }, [unsaved]));

  async function handleGenerateSeo() {
    const photoCount = media.filter((m) => m.type === "image").length;
    const { altTexts, ...texts } = await generateSeo({
      title: form.headline,
      description: form.description,
      locality: form.locality,
      propertyType: form.type,
      priceAmount: Number(form.price) || 0,
      areaSqft: Number(form.size) || 0,
      bhk: hasBhk(form.type) ? Number(form.bhk) : null,
      facing: form.facing,
      approval: form.approval,
      project: form.project,
      amenities: form.amenities,
      photoCount,
    });
    setSeo(texts);
    setMedia((list) => {
      let next = 0;
      return list.map((m) => (m.type === "image" ? { ...m, alt: altTexts[next++] || "" } : m));
    });
  }

  function handleContinue() {
    if (!form.headline.trim() || !form.description.trim() || !form.locality.trim() || !(Number(form.size) > 0) || !(Number(form.price) > 0)) {
      setError("Add the headline, description, location, size and price before continuing.");
      return;
    }
    if (!slug) {
      setError("Use some English letters or numbers in the headline: the web address is made from it.");
      return;
    }
    setError("");
    setStep("review");
    window.scrollTo(0, 0);
  }

  // Files not uploaded yet stay files here. That is enough for the preview.
  function buildRow(items, status) {
    const photos = items.filter((m) => m.type === "image");
    return {
      title: form.headline.trim(),
      property_type: form.type,
      price_amount: Number(form.price),
      locality: form.locality.trim(),
      latitude: null,
      longitude: null,
      area_sqft: Number(form.size),
      bhk: hasBhk(form.type) ? Number(form.bhk) : null,
      facing: form.facing,
      approval: form.approval,
      project: form.project || null,
      slug,
      description: form.description,
      meta_title: seo?.metaTitle || form.headline.trim(),
      meta_description: seo?.metaDescription || form.description,
      og_description: seo?.ogDescription || null,
      photo_alt_texts: photos.map((m) => m.alt || ""),
      amenities: form.amenities.filter((a) => a.name.trim()),
      photos: photos.map((m) => m.url || m.file),
      videos: items.filter((m) => m.type === "video").map((m) => m.url || m.file),
      status,
    };
  }

  // Uploads what is new. Each finished file is remembered, so trying again never sends it twice.
  async function uploadNewMedia() {
    const items = [...media];
    const waiting = items.filter((m) => !m.url);
    const totalSize = waiting.reduce((sum, m) => sum + m.file.size, 0);
    let sentSize = 0;
    for (const [i, item] of waiting.entries()) {
      const show = (part) => setProgress({
        label: `Uploading ${i + 1} of ${waiting.length}`,
        percent: Math.round(((sentSize + part * item.file.size) / totalSize) * 100),
      });
      show(0);
      try {
        const url = await uploadMedia(item.file, slug, show);
        items[items.indexOf(item)] = { ...item, url };
      } catch (err) {
        throw new Error(`Couldn't upload "${item.file.name}": ${err.message}`);
      } finally {
        setMedia([...items]);
      }
      sentSize += item.file.size;
    }
    return items;
  }

  async function handleSave(status) {
    setError("");
    setProgress({ label: "Saving…" });
    try {
      const items = await uploadNewMedia();
      setProgress({ label: "Saving…" });
      const row = buildRow(items, status);
      if (listingId) await updateListing(listingId, row);
      else await createListing(row);

      const kept = new Set(allMedia(row));
      const filesLeft = saved ? await removeMedia(allMedia(saved).filter((url) => !kept.has(url))) : 0;
      leaving.current = true;
      navigate("/listings", { state: { notice: savedNotice(saved?.status, status, filesLeft) } });
    } catch (err) {
      setError(err.code === "23505"
        ? "Another listing already has this web address. Change the headline a little and save again."
        : err.message || "The listing could not be saved. Please try again.");
      setProgress(null);
    }
  }

  const ready = !loading && !loadError;

  return (
    <div>
      <div className="flex items-center justify-between mb-8 gap-3">
        <div>
          <h1 className="text-2xl font-semibold text-neutral-900">{listingId ? "Edit property" : "Add property"}</h1>
          <p className="text-sm text-neutral-500 mt-0.5">
            {step === "details" ? "Step 1 of 2: property details" : "Step 2 of 2: check and save"}
          </p>
        </div>
        <button onClick={() => navigate("/listings")} disabled={!!progress} className="min-h-11 px-2 text-sm text-neutral-500 hover:text-neutral-900 disabled:opacity-50">Cancel</button>
      </div>

      {loading && <div className="text-center py-16 text-neutral-400 text-sm">Loading listing…</div>}
      {loadError && <p className="text-sm text-rose-600">{loadError}</p>}

      {ready && step === "details" && (
        <DetailsStep form={form} setForm={setForm} media={media} setMedia={setMedia} onContinue={handleContinue} error={error} />
      )}
      {ready && step === "review" && (
        <ReviewStep
          form={form}
          media={media}
          setMedia={setMedia}
          seo={seo}
          setSeo={setSeo}
          savedStatus={saved?.status}
          slug={slug}
          newSlug={saved?.status === "Draft" && headlineSlug && headlineSlug !== slug ? headlineSlug : ""}
          onUseNewSlug={() => setSavedSlug(headlineSlug)}
          onGenerateSeo={handleGenerateSeo}
          onPreview={() => setPreview({ ...buildRow(media, "Draft"), id: "preview", sale_status: saved?.sale_status })}
          onSave={handleSave}
          onBack={() => { setError(""); setStep("details"); window.scrollTo(0, 0); }}
          error={error}
          progress={progress}
        />
      )}

      {preview && <PreviewOverlay listing={preview} onClose={() => setPreview(null)} />}
      {blocker.state === "blocked" && (
        <ConfirmDialog
          title="Leave without saving?"
          confirmLabel="Leave"
          cancelLabel="Stay here"
          onConfirm={() => blocker.proceed()}
          onCancel={() => blocker.reset()}
        >
          What you changed on this page is not saved yet and will be lost.
        </ConfirmDialog>
      )}
    </div>
  );
}

function hasBhk(type) {
  return type === "Villa" || type === "Flat";
}

function savedNotice(before, after, filesLeft) {
  let notice = "Saved as a draft. It is not on your website.";
  if (after === "Published") notice = before === "Published" ? "Saved. Your website shows the changes now." : "Published. It is on your website now.";
  else if (before === "Published") notice = "Taken off your website and kept here as a draft.";
  return filesLeft > 0 ? `${notice} ${filesLeft} removed file(s) could not be deleted from storage.` : notice;
}
